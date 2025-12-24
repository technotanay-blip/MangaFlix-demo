import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storage } from '../services/storage';
import { ReaderMode, Manga, Chapter } from '../types';

export const ReaderPage: React.FC = () => {
  const { mangaId, chapterId } = useParams<{ mangaId: string; chapterId: string }>();
  const navigate = useNavigate();
  
  const [manga, setManga] = useState<Manga | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [allChapters, setAllChapters] = useState<Chapter[]>([]);
  
  const [mode, setMode] = useState<ReaderMode>(ReaderMode.VERTICAL);
  const [currentPage, setCurrentPage] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    storage.init();
    const allM = storage.getManga();
    const foundM = allM.find(m => m.id === mangaId);
    if (foundM) {
      setManga(foundM);
      const chaps = storage.getChaptersByManga(foundM.id);
      setAllChapters(chaps);
      const foundC = chaps.find(c => c.id === chapterId);
      if (foundC) setChapter(foundC);
      
      // Save to history
      const savedHistory = localStorage.getItem('user_history');
      let history = savedHistory ? JSON.parse(savedHistory) : [];
      // Remove duplicate
      history = history.filter((item: any) => item.mangaId !== mangaId);
      history.unshift({ mangaId, timestamp: Date.now() });
      localStorage.setItem('user_history', JSON.stringify(history.slice(0, 50)));
    }
  }, [mangaId, chapterId]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [chapterId]);

  if (!chapter || !manga) return <div className="p-12 text-center text-white">Chapter not found.</div>;

  const sortedChaps = [...allChapters].sort((a, b) => a.number - b.number);
  // findLast is ES2023+, using reverse and find for compatibility with common TypeScript targets
  const prevChapter = [...sortedChaps].reverse().find(c => c.number < chapter.number);
  const nextChapter = sortedChaps.find(c => c.number > chapter.number);

  return (
    <div className="min-h-screen bg-slate-950 pb-20 animate-in fade-in duration-500">
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between bg-slate-900/95 px-4 py-3 backdrop-blur-md border-b border-slate-800 shadow-2xl">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(`/manga/${mangaId}`)} className="text-slate-400 hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div>
            <h1 className="text-xs font-bold text-white md:text-sm line-clamp-1">{manga.title}</h1>
            <p className="text-[10px] text-slate-400">Chapter {chapter.number}</p>
          </div>
        </div>
        <button onClick={() => setShowSettings(!showSettings)} className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
        </button>
      </nav>

      {showSettings && (
        <div className="fixed top-16 right-4 z-[60] w-64 rounded-xl border border-slate-700 bg-slate-900 p-6 shadow-2xl animate-in slide-in-from-top-4 duration-200">
          <h3 className="mb-4 text-xs font-bold text-white uppercase tracking-widest">Reader Config</h3>
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-[10px] text-slate-500 font-bold uppercase">Reading Mode</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => setMode(ReaderMode.VERTICAL)}
                  className={`flex-1 rounded py-2 text-[10px] font-bold transition-all ${mode === ReaderMode.VERTICAL ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                >
                  Vertical
                </button>
                <button 
                  onClick={() => setMode(ReaderMode.HORIZONTAL)}
                  className={`flex-1 rounded py-2 text-[10px] font-bold transition-all ${mode === ReaderMode.HORIZONTAL ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                >
                  Paged
                </button>
              </div>
            </div>
            <button onClick={() => setShowSettings(false)} className="w-full rounded bg-slate-800 py-2 text-[10px] text-slate-400 hover:bg-slate-700 uppercase font-black">Close</button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-3xl pt-20">
        {mode === ReaderMode.VERTICAL ? (
          <div className="flex flex-col gap-0 shadow-2xl">
            {chapter.images.map((img, idx) => (
              <img key={idx} src={img} alt={`Page ${idx + 1}`} className="w-full select-none" loading="lazy" />
            ))}
          </div>
        ) : (
          <div className="relative shadow-2xl">
            <img src={chapter.images[currentPage]} alt={`Page ${currentPage + 1}`} className="mx-auto w-full select-none min-h-[500px] object-contain bg-slate-900" />
            <div className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize" onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))} />
            <div className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize" onClick={() => setCurrentPage(prev => Math.min(chapter.images.length - 1, prev + 1))} />
            <div className="mt-6 flex items-center justify-center gap-6 text-slate-400">
              <button onClick={() => setCurrentPage(prev => Math.max(0, prev - 1))} disabled={currentPage === 0} className="hover:text-white disabled:opacity-30">Prev</button>
              <span className="font-bebas text-lg tracking-widest">{currentPage + 1} / {chapter.images.length}</span>
              <button onClick={() => setCurrentPage(prev => Math.min(chapter.images.length - 1, prev + 1))} disabled={currentPage === chapter.images.length - 1} className="hover:text-white disabled:opacity-30">Next</button>
            </div>
          </div>
        )}

        <div className="mt-12 flex flex-col items-center gap-6 px-4">
          <div className="flex w-full items-center justify-between gap-4">
            {prevChapter ? (
              <button onClick={() => navigate(`/read/${mangaId}/${prevChapter.id}`)} className="flex-1 rounded-xl bg-slate-800 py-4 font-bold text-white transition-all hover:bg-slate-700 shadow-xl">← Previous</button>
            ) : <div className="flex-1" />}
            
            {nextChapter ? (
              <button onClick={() => navigate(`/read/${mangaId}/${nextChapter.id}`)} className="flex-1 rounded-xl bg-blue-600 py-4 font-bold text-white transition-all hover:bg-blue-700 shadow-xl">Next Chapter →</button>
            ) : (
              <button onClick={() => navigate(`/manga/${mangaId}`)} className="flex-1 rounded-xl bg-slate-800 py-4 font-bold text-white shadow-xl">Back to Details</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
