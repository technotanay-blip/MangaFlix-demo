
import React, { useState, useEffect } from 'react';
import { storage } from '../services/storage';
import { Manga } from '../types';
import { Link } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const [coins, setCoins] = useState(500);
  const [history, setHistory] = useState<{ mangaId: string, timestamp: number }[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [allManga, setAllManga] = useState<Manga[]>([]);

  useEffect(() => {
    storage.init();
    const load = () => {
      const savedCoins = localStorage.getItem('user_coins');
      if (savedCoins) setCoins(parseInt(savedCoins, 10));

      const savedHistory = localStorage.getItem('user_history');
      if (savedHistory) setHistory(JSON.parse(savedHistory));

      setBookmarks(storage.getBookmarks());
      setAllManga(storage.getManga());
    };

    load();
    window.addEventListener('coin_update', load);
    window.addEventListener('bookmark_update', load);
    return () => {
      window.removeEventListener('coin_update', load);
      window.removeEventListener('bookmark_update', load);
    };
  }, []);

  const historyDetails = history.map(h => {
    const m = allManga.find(item => item.id === h.mangaId);
    return { ...h, title: m?.title || 'Unknown', cover: m?.coverImage };
  }).slice(0, 10);

  const bookmarkedManga = allManga.filter(m => bookmarks.includes(m.id));

  return (
    <div className="max-w-6xl mx-auto py-8 md:py-12 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-32">
      <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 border border-slate-800 shadow-2xl relative overflow-hidden mb-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-600/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-10 relative z-10">
          <div className="relative">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 flex items-center justify-center text-5xl font-black text-white shadow-2xl">
              U
            </div>
            <div className="absolute -bottom-2 -right-2 bg-green-500 w-8 h-8 rounded-full border-4 border-slate-900"></div>
          </div>
          
          <div className="text-center md:text-left flex-1">
            <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter">Guest Explorer</h1>
            <p className="text-slate-500 font-bold mt-1 uppercase text-xs tracking-widest">Premium Member since 2024</p>
            <div className="mt-8 flex flex-wrap justify-center md:justify-start gap-4">
              <div className="bg-slate-950 px-6 py-4 rounded-3xl border border-slate-800 min-w-[140px]">
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Balance</p>
                <p className="text-2xl font-black text-yellow-500 italic">🪙 {coins}</p>
              </div>
              <div className="bg-slate-950 px-6 py-4 rounded-3xl border border-slate-800 min-w-[140px]">
                <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mb-1">Rank</p>
                <p className="text-2xl font-black text-blue-500 italic">LEGEND</p>
              </div>
            </div>
          </div>
          
          <Link to="/explore" className="bg-white text-slate-950 font-black py-4 px-10 rounded-2xl hover:scale-105 transition-transform shadow-xl shadow-white/5 uppercase text-sm tracking-widest">
            Top Up Coins
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          {/* Bookmarks */}
          <section className="space-y-6">
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3 italic">
              <span className="w-1.5 h-8 bg-red-600 rounded-full"></span>
              Your Bookmarks
            </h3>
            {bookmarkedManga.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {bookmarkedManga.map(m => (
                  <Link key={m.id} to={`/manga/${m.id}`} className="group space-y-3">
                    <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-slate-800 shadow-xl">
                      <img src={m.coverImage} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                    <h4 className="font-bold text-slate-200 line-clamp-1 text-sm group-hover:text-blue-500 transition-colors uppercase">{m.title}</h4>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="bg-slate-900/50 p-12 rounded-3xl border border-slate-800 border-dashed text-center">
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">No bookmarks found</p>
                <Link to="/explore" className="text-blue-500 text-xs font-black mt-4 inline-block underline">Explore New Series</Link>
              </div>
            )}
          </section>

          {/* Reading History */}
          <section className="space-y-6">
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3 italic">
              <span className="w-1.5 h-8 bg-blue-600 rounded-full"></span>
              Reading History
            </h3>
            <div className="space-y-4">
              {historyDetails.length > 0 ? historyDetails.map((h, i) => (
                <Link key={i} to={`/manga/${h.mangaId}`} className="bg-slate-900 p-4 rounded-3xl border border-slate-800 flex items-center gap-5 hover:border-blue-600 transition-all group">
                  <img src={h.cover} className="w-14 h-20 object-cover rounded-xl shadow-lg" alt="" />
                  <div className="flex-1">
                    <h4 className="font-black text-slate-200 uppercase tracking-tight group-hover:text-blue-500 transition-colors">{h.title}</h4>
                    <p className="text-[10px] text-slate-500 font-bold uppercase mt-1">Read on {new Date(h.timestamp).toLocaleDateString()}</p>
                  </div>
                  <svg className="w-5 h-5 text-slate-700 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                </Link>
              )) : (
                <p className="text-slate-600 italic">History is empty...</p>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-12">
          <section className="space-y-6">
            <h3 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3 italic">
              <span className="w-1.5 h-8 bg-purple-600 rounded-full"></span>
              Preferences
            </h3>
            <div className="bg-slate-900 rounded-[2rem] p-8 border border-slate-800 space-y-6 shadow-xl">
              <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Notifications</span>
                <div className="w-12 h-7 bg-blue-600 rounded-full relative shadow-inner">
                  <div className="absolute right-1 top-1 w-5 h-5 bg-white rounded-full shadow"></div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-950 rounded-2xl border border-slate-800">
                <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Safe Mode</span>
                <div className="w-12 h-7 bg-slate-700 rounded-full relative shadow-inner">
                  <div className="absolute left-1 top-1 w-5 h-5 bg-white rounded-full shadow"></div>
                </div>
              </div>
              <button className="w-full bg-red-600/10 border border-red-600/20 text-red-500 font-black py-4 rounded-2xl hover:bg-red-600 hover:text-white transition-all uppercase text-xs tracking-widest">
                Log Out
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};
