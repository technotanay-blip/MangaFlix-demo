
import React from 'react';
import { Link } from 'react-router-dom';
import { Manga } from '../types';

interface MangaCardProps {
  manga: Manga;
}

export const MangaCard: React.FC<MangaCardProps> = ({ manga }) => {
  return (
    <Link to={`/manga/${manga.id}`} className="group relative block overflow-hidden rounded-lg bg-slate-900 shadow-xl transition-all hover:-translate-y-1">
      <div className="aspect-[2/3] w-full overflow-hidden">
        <img 
          src={manga.coverImage} 
          alt={manga.title} 
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {manga.isHot && (
            <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow">Hot</span>
          )}
          <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white shadow">{manga.type}</span>
        </div>
        <div className="absolute top-2 right-2">
          <span className="flex items-center gap-1 rounded bg-black/60 px-2 py-0.5 text-[10px] font-bold text-yellow-400 backdrop-blur-sm">
            ★ {manga.rating}
          </span>
        </div>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-1 text-sm font-semibold text-slate-100 group-hover:text-blue-400">{manga.title}</h3>
        <p className="mt-1 text-[11px] text-slate-400">{manga.genres.slice(0, 2).join(', ')}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className={`text-[10px] font-medium ${manga.status === 'Ongoing' ? 'text-green-400' : 'text-slate-400'}`}>
            {manga.status}
          </span>
          <span className="text-[10px] text-slate-500">{manga.views.toLocaleString()} views</span>
        </div>
      </div>
    </Link>
  );
};
