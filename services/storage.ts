
import { Manga, Chapter, Post, Page, SiteSettings } from '../types';
import { MOCK_MANGA, MOCK_CHAPTERS } from '../constants';

const MANGA_KEY = 'mangaflow_manga';
const CHAPTERS_KEY = 'mangaflow_chapters';
const POSTS_KEY = 'mangaflow_posts';
const PAGES_KEY = 'mangaflow_pages';
const SETTINGS_KEY = 'mangaflow_settings';
const BOOKMARKS_KEY = 'mangaflow_bookmarks';

export const storage = {
  init: () => {
    if (!localStorage.getItem(MANGA_KEY)) localStorage.setItem(MANGA_KEY, JSON.stringify(MOCK_MANGA));
    if (!localStorage.getItem(CHAPTERS_KEY)) localStorage.setItem(CHAPTERS_KEY, JSON.stringify(MOCK_CHAPTERS));
    if (!localStorage.getItem(POSTS_KEY)) localStorage.setItem(POSTS_KEY, JSON.stringify([]));
    if (!localStorage.getItem(BOOKMARKS_KEY)) localStorage.setItem(BOOKMARKS_KEY, JSON.stringify([]));
    if (!localStorage.getItem(PAGES_KEY)) {
      localStorage.setItem(PAGES_KEY, JSON.stringify([
        { id: '1', title: 'Privacy Policy', slug: 'privacy', content: 'Our privacy policy...', lastModified: new Date().toISOString() },
        { id: '2', title: 'About Us', slug: 'about', content: 'About MangaFlow...', lastModified: new Date().toISOString() }
      ]));
    }
    if (!localStorage.getItem(SETTINGS_KEY)) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        siteName: 'MangaFlow',
        siteDescription: 'The ultimate reading platform',
        contactEmail: 'admin@mangaflow.com',
        maintenanceMode: false,
        logoUrl: ''
      }));
    }
  },

  // Manga & Chapters
  getManga: (): Manga[] => JSON.parse(localStorage.getItem(MANGA_KEY) || '[]'),
  saveManga: (manga: Manga[]) => { localStorage.setItem(MANGA_KEY, JSON.stringify(manga)); window.dispatchEvent(new Event('data_update')); },
  addManga: (manga: Manga) => storage.saveManga([manga, ...storage.getManga()]),
  updateManga: (updated: Manga) => storage.saveManga(storage.getManga().map(m => m.id === updated.id ? updated : m)),
  deleteManga: (id: string) => {
    storage.saveManga(storage.getManga().filter(m => m.id !== id));
    storage.saveChapters(storage.getChapters().filter(c => c.mangaId !== id));
  },
  getChapters: (): Chapter[] => JSON.parse(localStorage.getItem(CHAPTERS_KEY) || '[]'),
  getChaptersByManga: (id: string): Chapter[] => storage.getChapters().filter(c => c.mangaId === id),
  saveChapters: (chapters: Chapter[]) => { localStorage.setItem(CHAPTERS_KEY, JSON.stringify(chapters)); window.dispatchEvent(new Event('data_update')); },
  addChapter: (chapter: Chapter) => storage.saveChapters([...storage.getChapters(), chapter]),
  updateChapter: (updated: Chapter) => {
    const chapters = storage.getChapters();
    storage.saveChapters(chapters.map(c => c.id === updated.id ? updated : c));
  },
  deleteChapter: (id: string) => storage.saveChapters(storage.getChapters().filter(c => c.id !== id)),

  // Bookmarks
  getBookmarks: (): string[] => JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || '[]'),
  toggleBookmark: (id: string) => {
    const bookmarks = storage.getBookmarks();
    const updated = bookmarks.includes(id) ? bookmarks.filter(b => b !== id) : [...bookmarks, id];
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('bookmark_update'));
    return updated.includes(id);
  },

  // Posts (CMS)
  getPosts: (): Post[] => JSON.parse(localStorage.getItem(POSTS_KEY) || '[]'),
  savePosts: (posts: Post[]) => { localStorage.setItem(POSTS_KEY, JSON.stringify(posts)); window.dispatchEvent(new Event('data_update')); },
  addPost: (post: Post) => storage.savePosts([post, ...storage.getPosts()]),
  updatePost: (updated: Post) => storage.savePosts(storage.getPosts().map(p => p.id === updated.id ? updated : p)),
  deletePost: (id: string) => storage.savePosts(storage.getPosts().filter(p => p.id !== id)),

  // Pages (CMS)
  getPages: (): Page[] => JSON.parse(localStorage.getItem(PAGES_KEY) || '[]'),
  savePages: (pages: Page[]) => { localStorage.setItem(PAGES_KEY, JSON.stringify(pages)); window.dispatchEvent(new Event('data_update')); },
  addPage: (page: Page) => storage.savePages([page, ...storage.getPages()]),
  updatePage: (updated: Page) => storage.savePages(storage.getPages().map(p => p.id === updated.id ? updated : p)),
  deletePage: (id: string) => storage.savePages(storage.getPages().filter(p => p.id !== id)),

  // Settings
  getSettings: (): SiteSettings => JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}'),
  saveSettings: (settings: SiteSettings) => { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); window.dispatchEvent(new Event('data_update')); }
};
