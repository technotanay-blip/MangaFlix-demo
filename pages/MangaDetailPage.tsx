
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { AdBanner } from '../components/AdBanner';
import { Chapter, Manga } from '../types';

export const MangaDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [manga, setManga] = useState<Manga | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);
  const [unlockedChapters, setUnlockedChapters] = useState<string[]>([]);
  const [userCoins, setUserCoins] = useState<number>(500);

  useEffect(() => {
    storage.init();
    const loadData = () => {
      const allManga = storage.getManga();
      const foundManga = allManga.find(m => m.id === id);
      if (foundManga) {
        setManga(foundManga);
        setChapters(storage.getChaptersByManga(foundManga.id));
        const bookmarks = storage.getBookmarks();
        setIsBookmarked(bookmarks.includes(foundManga.id));
      }
    };

    loadData();
    window.addEventListener('data_update', loadData);
    window.addEventListener('bookmark_update', loadData);

    const savedUnlocked = localStorage.getItem('unlocked_chapters');
    if (savedUnlocked) setUnlockedChapters(JSON.parse(savedUnlocked));

    const savedCoins = localStorage.getItem('user_coins');
    if (savedCoins) setUserCoins(parseInt(savedCoins, 10));
    
    const handleCoinUpdate = () => {
      const saved = localStorage.getItem('user_coins');
      if (saved) setUserCoins(parseInt(saved, 10));
    };
    window.addEventListener('coin_update', handleCoinUpdate);
    
    return () => {
      window.removeEventListener('data_update', loadData);
      window.removeEventListener('bookmark_update', loadData);
      window.removeEventListener('coin_update', handleCoinUpdate);
    };
  }, [id]);

  if (!manga) return <div className="p-12 text-center text-white">Manga not found.</div>;

  const handleBookmarkToggle = () => {
    if (manga) {
      const newState = storage.toggleBookmark(manga.id);
      setIsBookmarked(newState);
    }
  };

  const handleChapterClick = (e: React.MouseEvent, chapter: Chapter) => {
    e.preventDefault();
    const isUnlocked = unlockedChapters.includes(chapter.id);
    if (chapter.isPremium && !isUnlocked) {
      setSelectedChapter(chapter);
    } else {
      navigate(`/read/${manga.id}/${chapter.id}`);
    }
  };

  const confirmUnlock = () => {
    if (!selectedChapter) return;
    if (userCoins >= selectedChapter.coinCost) {
      const newCoins = userCoins - selectedChapter.coinCost;
      const newUnlocked = [...unlockedChapters, selectedChapter.id];
      setUserCoins(newCoins);
      setUnlockedChapters(newUnlocked);
      localStorage.setItem('user_coins', newCoins.toString());
      localStorage.setItem('unlocked_chapters', JSON.stringify(newUnlocked));
      window.dispatchEvent(new Event('coin_update'));
      const targetChapterId = selectedChapter.id;
      setSelectedChapter(null);
      navigate(`/read/${manga.id}/${targetChapterId}`);
    } else {
      alert("You don't have enough coins!");
    }
  };

  return (
    <div className="pb-12 animate-in fade-in duration-700">
      {selectedChapter && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl bg-slate-900 p-8 shadow-2xl border border-slate-800 animate-in zoom-in duration-200">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-600/20 text-3xl mx-auto shadow-inner">🪙</div>
            <h3 className="text-center text-xl font-bold text-white">Unlock Chapter {selectedChapter.number}?</h3>
            <p className="mt-2 text-center text-sm text-slate-400">Costs <span className="font-bold text-yellow-500">{selectedChapter.coinCost} coins</span></p>
            <div className="mt-8 flex flex-col gap-3">
              <button onClick={confirmUnlock} disabled={userCoins < selectedChapter.coinCost} className="w-full rounded-2xl bg-blue-600 py-4 font-bold text-white shadow-lg shadow-blue-900/40">Unlock Now</button>
              <button onClick={() => setSelectedChapter(null)} className="w-full rounded-2xl bg-slate-800 py-4 font-bold text-slate-300">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="relative -mx-4 -mt-8 h-[250px] overflow-hidden md:h-[400px]">
        <img src={manga.coverImage} className="w-full h-full object-cover blur-3xl opacity-20" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
      </div>

      <div className="relative -mt-32 flex flex-col gap-8 md:flex-row md:items-start lg:-mt-56">
        <div className="w-48 shrink-0 self-center md:w-64 md:self-start">
          <img src={manga.coverImage} className="w-full rounded-2xl shadow-2xl border border-slate-800" alt={manga.title} />
          <div className="mt-4 flex flex-col gap-3">
            <button 
              onClick={handleBookmarkToggle}
              className={`flex w-full items-center justify-center gap-2 rounded-xl py-4 font-bold transition-all shadow-lg ${isBookmarked ? 'bg-red-600 text-white shadow-red-900/40' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
            >
              {isBookmarked ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" /></svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>
              )}
              {isBookmarked ? 'Bookmarked' : 'Add Bookmark'}
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-6">
          <div className="text-center md:text-left">
            <div className="flex flex-wrap justify-center md:justify-start items-center gap-2 mb-4">
              <span className="rounded-full bg-blue-600/20 px-3 py-1 text-[10px] font-bold uppercase text-blue-500 border border-blue-600/30">{manga.type}</span>
              <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase border ${manga.status === 'Ongoing' ? 'bg-green-600/20 text-green-500 border-green-600/30' : 'bg-slate-800 text-slate-400 border-slate-700'}`}>{manga.status}</span>
            </div>
            <h1 className="text-3xl font-black text-white md:text-5xl uppercase tracking-tighter">{manga.title}</h1>
            <p className="mt-3 text-slate-400 font-medium">Author: <span className="text-blue-500">{manga.author}</span> • Art: <span className="text-blue-500">{manga.artist}</span></p>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            {manga.genres.map(genre => (
              <span key={genre} className="rounded-full bg-slate-900 px-4 py-1.5 text-xs text-slate-300 border border-slate-800">
                {genre}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-3xl bg-slate-900/50 p-6 md:grid-cols-4 border border-slate-800 backdrop-blur-sm">
            {[
              { label: 'Rating', val: `${manga.rating} / 5`, color: 'text-yellow-400' },
              { label: 'Views', val: manga.views.toLocaleString(), color: 'text-slate-200' },
              { label: 'Chapters', val: chapters.length, color: 'text-slate-200' },
              { label: 'Year', val: manga.releaseYear, color: 'text-slate-200' }
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black mb-1">{stat.label}</p>
                <p className={`text-lg font-bold ${stat.color}`}>{stat.val}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="text-xl font-bold text-white uppercase tracking-tight">Synopsis</h3>
            <p className="text-slate-400 leading-relaxed text-sm md:text-base">{manga.description}</p>
          </div>
        </div>
      </div>

      <div className="mt-16 space-y-8">
        <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase flex items-center gap-3">
          <span className="h-8 w-1.5 bg-blue-600 rounded-full"></span>
          Available Chapters
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {chapters.sort((a,b) => b.number - a.number).map(chapter => (
            <a 
              key={chapter.id} 
              href={`#/read/${manga.id}/${chapter.id}`}
              onClick={(e) => handleChapterClick(e, chapter)}
              className="flex items-center justify-between p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-blue-600 transition-all group active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-xl bg-slate-800 flex items-center justify-center font-bebas text-2xl text-slate-500 group-hover:text-blue-500 transition-colors">
                  {chapter.number}
                </div>
                <div>
                  <h4 className="font-bold text-slate-200 line-clamp-1">Chapter {chapter.number}</h4>
                  <p className="text-[10px] text-slate-500 font-bold uppercase">{chapter.releaseDate}</p>
                </div>
              </div>
              {chapter.isPremium && !unlockedChapters.includes(chapter.id) ? (
                <div className="rounded-lg bg-yellow-600/10 px-2 py-1 text-[10px] font-bold text-yellow-500 border border-yellow-600/20">🪙 {chapter.coinCost}</div>
              ) : (
                <svg className="w-5 h-5 text-slate-700 group-hover:text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
              )}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
