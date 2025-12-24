
export type MangaType = 'Manga' | 'Manhwa' | 'Manhua';
export type MangaStatus = 'Ongoing' | 'Completed' | 'Hiatus';

export interface Manga {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  type: MangaType;
  status: MangaStatus;
  genres: string[];
  rating: number;
  views: number;
  author: string;
  artist: string;
  releaseYear: number;
  isHot?: boolean;
  isNew?: boolean;
  mangaDexId?: string;
}

export interface Chapter {
  id: string;
  mangaId: string;
  number: number;
  title: string;
  releaseDate: string;
  images: string[];
  isPremium: boolean;
  coinCost: number;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  author: string;
  date: string;
  image: string;
  status: 'Published' | 'Draft';
}

export interface Page {
  id: string;
  title: string;
  slug: string;
  content: string;
  lastModified: string;
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  maintenanceMode: boolean;
  logoUrl: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  coins: number;
  isPremium: boolean;
  bookmarks: string[];
  history: { mangaId: string; chapterId: string; timestamp: number }[];
}

export enum ReaderMode {
  VERTICAL = 'vertical',
  HORIZONTAL = 'horizontal'
}
