
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { Manga, Chapter, MangaType, MangaStatus, Post, Page, SiteSettings } from '../types';
import { GENRES } from '../constants';
import { mangadex } from '../services/mangadex';

type CMSSection = 'dashboard' | 'series' | 'posts' | 'pages' | 'users' | 'settings';

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<CMSSection>('dashboard');
  const [mangaList, setMangaList] = useState<Manga[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [userCoins, setUserCoins] = useState(500);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'chapters'>('details');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSyncing, setIsSyncing] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [syncProgress, setSyncProgress] = useState('');
  
  // Chapter specific editing
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null);

  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    try {
      storage.init();
      refreshData();
    } catch (err) {
      console.error("Failed to initialize storage:", err);
    }
  }, []);

  const refreshData = () => {
    setMangaList(storage.getManga() || []);
    setPosts(storage.getPosts() || []);
    setPages(storage.getPages() || []);
    const siteSettings = storage.getSettings();
    setSettings(siteSettings && Object.keys(siteSettings).length > 0 ? siteSettings : {
      siteName: 'MangaFlow',
      siteDescription: '',
      contactEmail: '',
      maintenanceMode: false,
      logoUrl: ''
    });
    const coins = localStorage.getItem('user_coins');
    if (coins) setUserCoins(parseInt(coins, 10));
  };

  const syncMangaChapters = async (manga: Manga) => {
    const mdId = manga.mangaDexId;
    if (!mdId) {
      alert(`No MangaDex ID found for "${manga.title}". Please provide one in the series editor.`);
      return;
    }

    setIsSyncing(true);
    setSyncProgress(`Syncing "${manga.title}"...`);

    try {
      const fetchedChapters = await mangadex.fetchChapters(mdId);
      const localMangaId = manga.id;
      
      const allChapters = storage.getChapters();
      const otherMangaChapters = allChapters.filter(c => c.mangaId !== localMangaId);
      const updatedChapters = [
        ...otherMangaChapters,
        ...fetchedChapters.map(c => ({ ...c, mangaId: localMangaId }))
      ];
      
      storage.saveChapters(updatedChapters);
      refreshData();
      alert(`Success! Synced ${fetchedChapters.length} chapters for "${manga.title}".`);
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Chapter sync failed.");
    } finally {
      setIsSyncing(false);
      setSyncProgress('');
    }
  };

  const handleUrlImport = async () => {
    const id = mangadex.extractId(importUrl);
    if (!id) {
      alert("Invalid URL. Please provide a valid MangaDex title URL.");
      return;
    }

    setIsSyncing(true);
    setSyncProgress('Fetching metadata...');
    
    try {
      const metadata = await mangadex.fetchManga(id);
      setSyncProgress('Syncing metadata...');
      
      const localMangaId = 'md_' + id;
      const allExistingManga = storage.getManga();
      const existingManga = allExistingManga.find(m => m.id === localMangaId);

      const newManga: Manga = {
        ...(metadata as Manga),
        id: localMangaId,
        mangaDexId: id,
        rating: existingManga?.rating || 4.8,
        views: existingManga?.views || Math.floor(Math.random() * 10000),
        isNew: true
      };

      if (existingManga) {
        storage.updateManga(newManga);
      } else {
        storage.addManga(newManga);
      }

      setSyncProgress('Fetching all chapters...');
      const fetchedChapters = await mangadex.fetchChapters(id);
      
      setSyncProgress(`Storing ${fetchedChapters.length} chapters...`);
      const existingChapters = storage.getChapters();
      
      const otherMangaChapters = existingChapters.filter(c => c.mangaId !== localMangaId);
      const updatedChapters = [
        ...otherMangaChapters,
        ...fetchedChapters.map(c => ({ ...c, mangaId: localMangaId }))
      ];
      
      storage.saveChapters(updatedChapters);

      setImportUrl('');
      setSyncProgress('');
      refreshData();
      alert(`Sync Complete! "${newManga.title}" imported with ${fetchedChapters.length} chapters.`);
    } catch (error: any) {
      console.error(error);
      alert(error.message || "Sync failed. Check console for details.");
    } finally {
      setIsSyncing(false);
      setSyncProgress('');
    }
  };

  const handleSyncChapters = async () => {
    if (editingItem) {
      await syncMangaChapters(editingItem);
    }
  };

  const handleMangaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem?.id) storage.updateManga(editingItem);
    else storage.addManga({ ...editingItem, id: Date.now().toString(), isNew: true, rating: 4.5, views: 0 });
    setIsModalOpen(false);
    refreshData();
  };

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem?.id) storage.updatePost(editingItem);
    else storage.addPost({ ...editingItem, id: 'post_' + Date.now(), date: new Date().toISOString() });
    setIsModalOpen(false);
    refreshData();
  };

  const handlePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem?.id) storage.updatePage(editingItem);
    else storage.addPage({ ...editingItem, id: 'page_' + Date.now(), lastModified: new Date().toISOString() });
    setIsModalOpen(false);
    refreshData();
  };

  const deleteItem = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    if (activeSection === 'series') storage.deleteManga(id);
    if (activeSection === 'posts') storage.deletePost(id);
    if (activeSection === 'pages') storage.deletePage(id);
    refreshData();
  };

  const updateCoins = (amount: number) => {
    const newVal = userCoins + amount;
    setUserCoins(newVal);
    localStorage.setItem('user_coins', newVal.toString());
    window.dispatchEvent(new Event('coin_update'));
  };

  const handleChapterUpdate = (chapter: Chapter) => {
    storage.updateChapter(chapter);
    refreshData();
  };

  const renderSidebar = () => {
    const menuItems = [
      { id: 'dashboard', label: 'Overview', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
      { id: 'series', label: 'Series', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
      { id: 'posts', label: 'Posts', icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z' },
      { id: 'pages', label: 'Pages', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
      { id: 'users', label: 'Users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
      { id: 'settings', label: 'Config', icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z' }
    ];
    return (
      <aside className="w-20 md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen sticky top-0 z-40">
        <div className="p-4 md:p-8 flex justify-center md:justify-start border-b border-slate-800/50 mb-2">
          <Link to="/" className="group flex items-center gap-2 hover:scale-105 transition-all">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center font-bebas text-white shadow-lg shadow-blue-900/40">MF</div>
            <h2 className="hidden md:block font-bebas text-2xl text-blue-500 tracking-wider group-hover:text-blue-400 transition-colors">Manga<span className="text-white">Flow</span></h2>
          </Link>
        </div>
        <nav className="flex-1 px-2 md:px-4 space-y-1">
          {menuItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setActiveSection(item.id as CMSSection); setCurrentPage(1); }}
              className={`w-full flex items-center justify-center md:justify-start gap-4 px-3 py-4 md:py-3 rounded-2xl transition-all font-bold text-sm ${activeSection === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-300'}`}
            >
              <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} /></svg>
              <span className="hidden md:block">{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-slate-800/50">
          <button onClick={() => navigate('/')} className="w-full flex items-center justify-center md:justify-start gap-4 px-3 py-3 rounded-2xl text-slate-500 hover:bg-slate-800 hover:text-white transition-all font-bold text-xs">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
            <span className="hidden md:block">Back to Site</span>
          </button>
        </div>
      </aside>
    );
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-8 animate-in fade-in duration-500">
            <h1 className="text-4xl font-black text-white italic tracking-tighter">DASHBOARD</h1>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {[
                { label: 'Total Series', count: mangaList.length, color: 'text-blue-500', bg: 'bg-blue-600/10' },
                { label: 'Published Posts', count: posts.length, color: 'text-purple-500', bg: 'bg-purple-600/10' },
                { label: 'Static Pages', count: pages.length, color: 'text-green-500', bg: 'bg-green-600/10' },
                { label: 'User Balance', count: `🪙 ${userCoins}`, color: 'text-yellow-500', bg: 'bg-yellow-600/10' }
              ].map(stat => (
                <div key={stat.label} className={`border border-slate-800 p-6 rounded-[2rem] ${stat.bg}`}>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">{stat.label}</p>
                  <p className={`text-3xl font-black ${stat.color} italic`}>{stat.count}</p>
                </div>
              ))}
            </div>
            
            <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 backdrop-blur-sm shadow-2xl">
              <h3 className="text-xl font-bold text-white mb-6 uppercase tracking-tighter">Bulk Chapter Importer (MangaDex)</h3>
              <div className="flex flex-col md:flex-row gap-4">
                <input 
                  type="text" 
                  placeholder="Paste MangaDex Title URL (e.g., https://mangadex.org/title/...)" 
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-600 transition-colors"
                  value={importUrl}
                  onChange={(e) => setImportUrl(e.target.value)}
                />
                <button 
                  disabled={isSyncing || !importUrl}
                  onClick={handleUrlImport}
                  className={`px-10 py-4 rounded-2xl font-black text-xs uppercase transition-all shadow-xl flex items-center justify-center gap-3 ${isSyncing ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-900/40'}`}
                >
                  {isSyncing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : 'Fetch & Sync All'}
                </button>
              </div>
              {syncProgress && (
                <p className="mt-4 text-xs text-blue-400 font-bold uppercase tracking-widest animate-pulse">{syncProgress}</p>
              )}
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 backdrop-blur-sm">
              <h3 className="text-xl font-bold text-white mb-6">Manual Management</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button onClick={() => { setEditingItem({ title: '', type: 'Manga', status: 'Ongoing', genres: [] }); setIsModalOpen(true); setActiveSection('series'); }} className="bg-slate-800 hover:bg-slate-700 py-6 px-4 rounded-3xl font-black text-sm uppercase transition-all shadow-xl">New Series</button>
                <button onClick={() => { setEditingItem({ title: '', status: 'Published' }); setIsModalOpen(true); setActiveSection('posts'); }} className="bg-slate-800 hover:bg-slate-700 py-6 px-4 rounded-3xl font-black text-sm uppercase transition-all shadow-xl">New Post</button>
                <button onClick={() => { setEditingItem({ title: '', slug: '' }); setIsModalOpen(true); setActiveSection('pages'); }} className="bg-slate-800 hover:bg-slate-700 py-6 px-4 rounded-3xl font-black text-sm uppercase transition-all shadow-xl">New Page</button>
              </div>
            </div>
          </div>
        );
      case 'series':
      case 'posts':
      case 'pages':
        const list = activeSection === 'series' ? mangaList : activeSection === 'posts' ? posts : pages;
        const totalPages = Math.ceil(list.length / ITEMS_PER_PAGE);
        const paginatedList = list.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
        return (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase">{activeSection}</h1>
                {isSyncing && (
                  <div className="flex items-center gap-2 px-4 py-2 bg-blue-600/10 rounded-full border border-blue-600/30">
                    <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{syncProgress || 'Processing...'}</span>
                  </div>
                )}
              </div>
              <button onClick={() => { setEditingItem({}); setIsModalOpen(true); setActiveTab('details'); }} className="bg-blue-600 hover:bg-blue-700 text-white font-black py-4 px-10 rounded-2xl shadow-xl shadow-blue-900/40 uppercase text-xs">Create New</button>
            </div>
            <div className="bg-slate-900 border border-slate-800 rounded-[2rem] overflow-hidden shadow-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-950/50">
                    <tr className="text-[10px] text-slate-500 uppercase font-black tracking-widest border-b border-slate-800">
                      <th className="px-8 py-5">Content</th>
                      <th className="px-8 py-5">Metadata</th>
                      <th className="px-8 py-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {paginatedList.map((item: any) => (
                      <tr key={item.id} className="group hover:bg-slate-800/20 transition-colors">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-4">
                            {item.coverImage && <img src={item.coverImage} className="w-10 h-14 object-cover rounded shadow-lg" />}
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-200 group-hover:text-blue-500 transition-colors">{item.title}</span>
                              {activeSection === 'series' && item.mangaDexId && (
                                <span className="text-[9px] text-slate-600 font-mono mt-0.5">{item.mangaDexId}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-4">
                          <span className="text-slate-500 text-[10px] font-black uppercase tracking-tighter">
                            {activeSection === 'series' ? `${item.type} | ${item.status}` : activeSection === 'posts' ? `${item.status}` : `/${item.slug}`}
                          </span>
                        </td>
                        <td className="px-8 py-4 text-right">
                          <div className="flex justify-end items-center gap-2">
                            {activeSection === 'series' && (
                              <button 
                                disabled={isSyncing}
                                onClick={() => syncMangaChapters(item)}
                                className="px-4 py-2 bg-slate-800 rounded-xl text-[10px] font-black text-green-500 hover:bg-slate-700 transition-all disabled:opacity-50"
                              >
                                {isSyncing ? '...' : 'Fetch All Chapters'}
                              </button>
                            )}
                            <button onClick={() => { setEditingItem(item); setIsModalOpen(true); setActiveTab('details'); }} className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-black text-blue-500 hover:bg-slate-700 transition-all">EDIT</button>
                            <button onClick={() => deleteItem(item.id)} className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-black text-red-500 hover:bg-slate-700 transition-all">DEL</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="p-6 border-t border-slate-800 flex items-center justify-between">
                  <p className="text-xs text-slate-500 font-bold uppercase">Showing page {currentPage} of {totalPages}</p>
                  <div className="flex gap-2">
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-bold disabled:opacity-20 transition-all">Previous</button>
                    <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(p => p + 1)} className="px-4 py-2 bg-slate-800 rounded-xl text-xs font-bold disabled:opacity-20 transition-all">Next</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case 'users':
        return (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase">USER MANAGEMENT</h1>
            <div className="bg-slate-900 border border-slate-800 p-12 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-600/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
              <div className="relative z-10 text-center md:text-left">
                <p className="text-xs text-slate-500 uppercase tracking-widest font-black mb-2">Simulated Global User Balance</p>
                <p className="text-6xl font-black text-yellow-500 italic">🪙 {userCoins}</p>
              </div>
              <div className="grid grid-cols-2 gap-3 relative z-10">
                <button onClick={() => updateCoins(100)} className="bg-green-600/10 border border-green-600/20 text-green-500 px-6 py-4 rounded-2xl font-black uppercase text-xs hover:bg-green-600 hover:text-white transition-all">+100</button>
                <button onClick={() => updateCoins(500)} className="bg-blue-600/10 border border-blue-600/20 text-blue-500 px-6 py-4 rounded-2xl font-black uppercase text-xs hover:bg-blue-600 hover:text-white transition-all">+500</button>
                <button onClick={() => updateCoins(-100)} className="bg-red-600/10 border border-red-600/20 text-red-500 px-6 py-4 rounded-2xl font-black uppercase text-xs hover:bg-red-600 hover:text-white transition-all">-100</button>
                <button onClick={() => { if(window.confirm('Reset?')) updateCoins(-userCoins); }} className="bg-slate-800 px-6 py-4 rounded-2xl font-black uppercase text-xs text-slate-400">RESET</button>
              </div>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase">SITE CONFIG</h1>
            <form onSubmit={(e) => { e.preventDefault(); if(settings) { storage.saveSettings(settings); alert('Saved!'); } }} className="max-w-2xl space-y-6">
              <div className="bg-slate-900 border border-slate-800 p-10 rounded-[2.5rem] space-y-8 shadow-2xl">
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 block">Site Title</label>
                    <input className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-600 transition-colors" value={settings?.siteName || ''} onChange={e => setSettings({...settings!, siteName: e.target.value})} />
                  </div>
                  <div>
                    <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 block">SEO Meta Description</label>
                    <textarea className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none h-32 focus:border-blue-600 transition-colors" value={settings?.siteDescription || ''} onChange={e => setSettings({...settings!, siteDescription: e.target.value})} />
                  </div>
                </div>
                <div className="p-6 bg-slate-950 rounded-3xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-white uppercase tracking-tight">Maintenance Mode</p>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">Locks the frontend for public users</p>
                  </div>
                  <input type="checkbox" className="w-8 h-8 rounded-xl accent-blue-600" checked={settings?.maintenanceMode || false} onChange={e => setSettings({...settings!, maintenanceMode: e.target.checked})} />
                </div>
                <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-[1.5rem] shadow-2xl shadow-blue-900/40 uppercase tracking-widest text-xs">Commit Changes</button>
              </div>
            </form>
          </div>
        );
    }
  };

  const renderModal = () => {
    if (!isModalOpen || !editingItem) return null;
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl">
        <div className="w-full max-w-5xl rounded-[3rem] bg-slate-900 shadow-3xl border border-slate-800 flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in duration-300">
          <div className="p-8 md:p-10 border-b border-slate-800 flex items-center justify-between bg-slate-950/20">
            <h2 className="text-3xl font-black text-white uppercase italic tracking-tighter">Editor: {activeSection.slice(0, -1)}</h2>
            <button onClick={() => setIsModalOpen(false)} className="bg-slate-800 p-3 rounded-full text-slate-400 hover:text-white transition-colors"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg></button>
          </div>
          {activeSection === 'series' && editingItem.id && (
            <div className="flex border-b border-slate-800 px-10 gap-8">
              <button onClick={() => setActiveTab('details')} className={`py-6 text-xs font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'details' ? 'border-blue-600 text-white' : 'border-transparent text-slate-500'}`}>General Meta</button>
              <button onClick={() => setActiveTab('chapters')} className={`py-6 text-xs font-black uppercase tracking-widest border-b-4 transition-all ${activeTab === 'chapters' ? 'border-blue-600 text-white' : 'border-transparent text-slate-500'}`}>Chapter Index</button>
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-10 bg-slate-900/40">
            {activeSection === 'series' && activeTab === 'details' && (
              <form onSubmit={handleMangaSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">Series Title</label>
                    <input placeholder="e.g., Solo Leveling" className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-600" value={editingItem.title || ''} onChange={e => setEditingItem({...editingItem, title: e.target.value})} required />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block">MangaDex ID (UUID)</label>
                    <input placeholder="e.g., 80151f16-1f30-474c-be88-1d211a768e82" className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-600" value={editingItem.mangaDexId || ''} onChange={e => setEditingItem({...editingItem, mangaDexId: e.target.value})} />
                  </div>
                  <div><label className="text-[10px] font-black text-slate-500 mb-2 block uppercase tracking-widest">Cover Asset URL</label><input placeholder="https://..." className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none focus:border-blue-600" value={editingItem.coverImage || ''} onChange={e => setEditingItem({...editingItem, coverImage: e.target.value})} required /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-[10px] font-black text-slate-500 mb-2 block uppercase tracking-widest">Format</label><select className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none" value={editingItem.type || 'Manga'} onChange={e => setEditingItem({...editingItem, type: e.target.value})}>
                      <option value="Manga">Manga</option><option value="Manhwa">Manhwa</option><option value="Manhua">Manhua</option>
                    </select></div>
                    <div><label className="text-[10px] font-black text-slate-500 mb-2 block uppercase tracking-widest">Cycle</label><select className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white outline-none" value={editingItem.status || 'Ongoing'} onChange={e => setEditingItem({...editingItem, status: e.target.value})}>
                      <option value="Ongoing">Ongoing</option><option value="Completed">Completed</option>
                    </select></div>
                  </div>
                </div>
                <div className="space-y-6">
                  <div><label className="text-[10px] font-black text-slate-500 mb-2 block uppercase tracking-widest">Plot Synopsis</label><textarea className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white h-40 focus:border-blue-600" value={editingItem.description || ''} onChange={e => setEditingItem({...editingItem, description: e.target.value})} /></div>
                  <div><label className="text-[10px] font-black text-slate-500 mb-2 block uppercase tracking-widest">Genre Tags</label>
                    <div className="flex flex-wrap gap-2 p-4 bg-slate-950 rounded-3xl border border-slate-800 max-h-40 overflow-y-auto">
                      {GENRES.map(g => (
                        <button key={g} type="button" onClick={() => { const cur = editingItem.genres || []; setEditingItem({...editingItem, genres: cur.includes(g) ? cur.filter((x:any) => x !== g) : [...cur, g]}) }} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all ${editingItem.genres?.includes(g) ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500 hover:text-slate-300'}`}>{g}</button>
                      ))}
                    </div>
                  </div>
                  <button type="submit" className="w-full bg-blue-600 py-5 rounded-2xl text-white font-black uppercase text-xs tracking-widest shadow-2xl">Publish Metadata</button>
                </div>
              </form>
            )}
            {activeSection === 'series' && activeTab === 'chapters' && editingItem.id && (
              <div className="space-y-8">
                <div className="bg-slate-950/50 p-8 rounded-[2rem] border border-slate-800 shadow-inner flex flex-col md:flex-row gap-8 items-start">
                  <div className="flex-1 w-full">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 italic">Append New Segment</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <input type="number" step="0.1" placeholder="Idx" className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white" id="chNum" />
                      <input type="text" placeholder="Segment Heading" className="md:col-span-3 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white" id="chTitle" />
                      <textarea placeholder="Image Assets (CSV URLs)" className="md:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white h-24" id="chImages" />
                      <button onClick={() => {
                        const num = (document.getElementById('chNum') as HTMLInputElement).value;
                        const title = (document.getElementById('chTitle') as HTMLInputElement).value;
                        const imgs = (document.getElementById('chImages') as HTMLInputElement).value;
                        if (!num || !title || !imgs) return alert('Incomplete data');
                        storage.addChapter({ id: 'chap_'+Date.now(), mangaId: editingItem.id, number: parseFloat(num), title, images: imgs.split(','), releaseDate: new Date().toISOString().split('T')[0], isPremium: false, coinCost: 0 });
                        refreshData();
                        (document.getElementById('chNum') as HTMLInputElement).value = ''; (document.getElementById('chTitle') as HTMLInputElement).value = ''; (document.getElementById('chImages') as HTMLInputElement).value = '';
                      }} className="md:col-span-4 bg-green-600 hover:bg-green-700 text-white font-black py-4 rounded-2xl shadow-xl shadow-green-900/40 text-xs uppercase transition-all active:scale-95">Commit Segment</button>
                    </div>
                  </div>
                  
                  <div className="w-full md:w-64 space-y-4">
                    <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-6 italic">MangaDex Sync</h4>
                    <button 
                      disabled={isSyncing || !editingItem.mangaDexId}
                      onClick={handleSyncChapters}
                      className={`w-full py-6 rounded-2xl font-black text-[10px] uppercase transition-all shadow-xl flex flex-col items-center justify-center gap-2 ${isSyncing ? 'bg-slate-800 text-slate-600' : (editingItem.mangaDexId ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-900/40' : 'bg-slate-800 text-slate-600 cursor-not-allowed')}`}
                    >
                      {isSyncing ? (
                        <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                      ) : (
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                      )}
                      <span>{isSyncing ? 'Syncing...' : 'Fetch All Chapters'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(storage.getChaptersByManga(editingItem.id) || []).sort((a,b)=>b.number-a.number).map(c => (
                    <div key={c.id} className={`bg-slate-950 p-6 rounded-3xl border transition-all flex flex-col gap-4 group ${c.isPremium ? 'border-yellow-600/30' : 'border-slate-800 hover:border-blue-600/50'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-2">
                            <span className="font-black text-slate-200 uppercase tracking-tighter italic">CH.{c.number}</span>
                            {c.isPremium && <span className="text-[8px] bg-yellow-600/20 text-yellow-500 px-1.5 py-0.5 rounded uppercase font-black">PREMIUM</span>}
                          </div>
                          <span className="text-[10px] text-slate-500 font-bold truncate w-32">{c.title}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setEditingChapterId(editingChapterId === c.id ? null : c.id)}
                            className={`p-2 rounded-xl transition-all ${editingChapterId === c.id ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-500 hover:text-slate-300'}`}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /></svg>
                          </button>
                          <button onClick={() => { if(confirm('Are you sure you want to delete this chapter?')){ storage.deleteChapter(c.id); refreshData(); } }} className="text-red-500 opacity-0 group-hover:opacity-100 transition-all font-black text-[10px] hover:scale-110 active:scale-95 p-2">DELETE</button>
                        </div>
                      </div>

                      {editingChapterId === c.id && (
                        <div className="pt-4 border-t border-slate-800 space-y-4 animate-in slide-in-from-top-2 duration-200 bg-slate-900/50 p-4 rounded-2xl mt-2">
                           <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Pricing Type</span>
                              <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                                <button 
                                  onClick={() => handleChapterUpdate({...c, isPremium: false})}
                                  className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all ${!c.isPremium ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                  Free
                                </button>
                                <button 
                                  onClick={() => handleChapterUpdate({...c, isPremium: true})}
                                  className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter transition-all ${c.isPremium ? 'bg-yellow-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                  Premium
                                </button>
                              </div>
                           </div>
                           {c.isPremium && (
                             <div className="flex items-center justify-between gap-4 animate-in fade-in slide-in-from-bottom-2">
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-yellow-500 text-sm">🪙</span>
                                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Coin Cost</span>
                                </div>
                                <input 
                                  type="number" 
                                  className="w-24 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-yellow-500 font-bold text-right outline-none focus:border-yellow-600 transition-all"
                                  value={c.coinCost || 0}
                                  onChange={(e) => handleChapterUpdate({...c, coinCost: parseInt(e.target.value) || 0})}
                                />
                             </div>
                           )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeSection === 'posts' && (
              <form onSubmit={handlePostSubmit} className="space-y-8">
                <div className="space-y-6">
                  <input placeholder="Announcement Heading" className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-8 py-5 text-lg font-black text-white" value={editingItem.title || ''} onChange={e => setEditingItem({...editingItem, title: e.target.value})} required />
                  <textarea placeholder="Main Narrative (Supports HTML)" className="w-full bg-slate-950 border border-slate-800 rounded-[2rem] px-8 py-6 text-sm text-white h-80 focus:border-purple-600 transition-colors" value={editingItem.content || ''} onChange={e => setEditingItem({...editingItem, content: e.target.value})} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input placeholder="Feature Image Link" className="bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white" value={editingItem.image || ''} onChange={e => setEditingItem({...editingItem, image: e.target.value})} />
                  <select className="bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white" value={editingItem.status || 'Published'} onChange={e => setEditingItem({...editingItem, status: e.target.value})}>
                    <option value="Published">Status: Published</option><option value="Draft">Status: Draft</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-purple-600 py-6 rounded-3xl text-white font-black uppercase text-xs tracking-widest shadow-2xl">Sync Post</button>
              </form>
            )}
            {activeSection === 'pages' && (
              <form onSubmit={handlePageSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input placeholder="Page Alias" className="bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white" value={editingItem.title || ''} onChange={e => setEditingItem({...editingItem, title: e.target.value})} required />
                  <input placeholder="Permalink Segment" className="bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-sm text-white" value={editingItem.slug || ''} onChange={e => setEditingItem({...editingItem, slug: e.target.value})} required />
                </div>
                <textarea placeholder="Page Architecture (HTML Content)" className="w-full bg-slate-950 border border-slate-800 rounded-[2rem] px-8 py-6 text-sm text-white h-[400px] font-mono focus:border-green-600 transition-colors" value={editingItem.content || ''} onChange={e => setEditingItem({...editingItem, content: e.target.value})} />
                <button type="submit" className="w-full bg-green-600 py-6 rounded-3xl text-white font-black uppercase text-xs tracking-widest shadow-2xl">Publish Blueprint</button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex bg-slate-950 min-h-screen -mx-4 -my-6 overflow-hidden">
      {renderSidebar()}
      <main className="flex-1 overflow-y-auto max-h-screen pb-20 md:pb-0">
        <header className="bg-slate-900 border-b border-slate-800 p-4 md:p-6 flex justify-between items-center sticky top-0 z-40 backdrop-blur-md bg-opacity-80">
          <div className="flex items-center gap-4">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Active <span className="text-white underline">CMS-Core</span></p>
          </div>
          <button onClick={() => navigate('/')} className="text-[10px] font-black text-blue-500 hover:text-white transition-all uppercase tracking-widest bg-blue-600/10 px-4 py-2 rounded-full border border-blue-600/30">Live View →</button>
        </header>
        <div className="p-4 md:p-12 pb-32">
          {renderContent()}
        </div>
      </main>
      {renderModal()}
    </div>
  );
};
