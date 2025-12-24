
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { storage } from '../services/storage';
import { Manga } from '../types';
import { MangaCard } from '../components/MangaCard';
import { AdBanner } from '../components/AdBanner';
import { GENRES } from '../constants';

export const HomePage: React.FC = () => {
  const [allManga, setAllManga] = useState<Manga[]>([]);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    storage.init();
    const load = () => setAllManga(storage.getManga());
    load();
    window.addEventListener('data_update', load);
    return () => window.removeEventListener('data_update', load);
  }, []);

  const hotManga = allManga.filter(m => m.isHot);
  const latestUpdates = [...allManga].sort((a, b) => b.releaseYear - a.releaseYear);

  useEffect(() => {
    if (hotManga.length === 0) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % hotManga.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [hotManga.length]);

  return (
    <div className="space-y-12 pb-12 animate-in fade-in duration-700">
      {/* Hero Slider */}
      {hotManga.length > 0 && (
        <section className="relative h-[400px] w-full overflow-hidden rounded-2xl md:h-[500px] shadow-2xl">
          {hotManga.map((manga, idx) => (
            <div 
              key={manga.id} 
              className={`absolute inset-0 transition-opacity duration-1000 ${idx === activeSlide ? 'opacity-100' : 'opacity-0'}`}
            >
              <img src={manga.coverImage} className="h-full w-full object-cover brightness-50" alt={manga.title} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
              <div className="absolute bottom-0 left-0 p-8 md:p-12 w-full max-w-2xl">
                <span className="mb-2 inline-block rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white shadow-lg">Trending Now</span>
                <h1 className="font-bebas text-4xl md:text-6xl text-white drop-shadow-2xl">{manga.title}</h1>
                <p className="mt-4 line-clamp-3 text-sm text-slate-300 md:text-base leading-relaxed">{manga.description}</p>
                <div className="mt-6 flex flex-wrap gap-4">
                  <Link to={`/manga/${manga.id}`} className="rounded-full bg-blue-600 px-8 py-3 font-bold text-white transition-all hover:bg-blue-700 hover:scale-105 shadow-xl">Read Now</Link>
                  <button className="rounded-full bg-slate-800/80 px-8 py-3 font-bold text-white backdrop-blur-md transition-all hover:bg-slate-700 hover:scale-105">+ Bookmark</button>
                </div>
              </div>
            </div>
          ))}
          {/* Slider Nav */}
          <div className="absolute bottom-6 right-8 flex gap-2">
            {hotManga.map((_, idx) => (
              <button 
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className={`h-2 w-8 rounded-full transition-all ${idx === activeSlide ? 'bg-blue-500 scale-125' : 'bg-slate-600/50 hover:bg-slate-500'}`}
              />
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <div className="lg:col-span-3 space-y-12">
          {/* Latest Updates */}
          <section>
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="h-8 w-1 bg-blue-600 rounded-full"></span>
                Latest Updates
              </h2>
              <Link to="/explore" className="text-sm text-blue-400 hover:text-blue-300 font-semibold">View All</Link>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {latestUpdates.map(manga => (
                <MangaCard key={manga.id} manga={manga} />
              ))}
            </div>
          </section>

          <AdBanner position="inline" />

          {/* New Arrivals */}
          <section>
            <div className="mb-6 flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <span className="h-8 w-1 bg-purple-600 rounded-full"></span>
                New Arrivals
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {allManga.filter(m => m.isNew).map(manga => (
                <MangaCard key={manga.id} manga={manga} />
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-8">
          <div className="rounded-xl bg-slate-900 p-6 border border-slate-800 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-white">Popular Genres</h3>
            <div className="flex flex-wrap gap-2">
              {GENRES.slice(0, 10).map(genre => (
                <Link 
                  key={genre} 
                  to={`/explore?genre=${genre}`}
                  className="rounded-full bg-slate-800 px-3 py-1 text-[11px] text-slate-300 hover:bg-blue-600 hover:text-white transition-all border border-slate-700"
                >
                  {genre}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-slate-900 p-6 border border-slate-800 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-white">Top 5 This Week</h3>
            <div className="space-y-4">
              {allManga.slice(0, 5).map((manga, idx) => (
                <Link key={manga.id} to={`/manga/${manga.id}`} className="flex items-center gap-4 group">
                  <span className="text-2xl font-bebas text-slate-700 group-hover:text-blue-500 transition-colors">{idx + 1}</span>
                  <img src={manga.coverImage} className="h-14 w-10 rounded object-cover shadow-md" alt="" />
                  <div>
                    <h4 className="text-sm font-semibold text-slate-200 group-hover:text-blue-400 transition-colors line-clamp-1">{manga.title}</h4>
                    <p className="text-[10px] text-slate-500">{manga.views.toLocaleString()} views</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <AdBanner position="sidebar" />
        </aside>
      </div>
    </div>
  );
};
