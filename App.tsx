
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { MangaDetailPage } from './pages/MangaDetailPage';
import { ReaderPage } from './pages/ReaderPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ProfilePage } from './pages/ProfilePage';

const Navbar: React.FC = () => {
  const location = useLocation();
  const isReader = location.pathname.startsWith('/read/');
  const isAdmin = location.pathname.startsWith('/admin');
  
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem('user_coins');
    return saved ? parseInt(saved, 10) : 500;
  });

  useEffect(() => {
    const handleStorage = () => {
      const saved = localStorage.getItem('user_coins');
      if (saved) setCoins(parseInt(saved, 10));
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('coin_update', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('coin_update', handleStorage);
    };
  }, []);

  if (isReader || isAdmin) return null;

  return (
    <nav className="sticky top-0 z-50 w-full bg-slate-950/80 backdrop-blur-md border-b border-slate-800 safe-top">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:py-4">
        <div className="flex items-center gap-8">
          <Link to="/" className="font-bebas text-2xl md:text-3xl tracking-wider text-blue-500">Manga<span className="text-white">Flow</span></Link>
          <div className="hidden items-center gap-6 md:flex">
            <Link to="/" className={`text-sm font-semibold transition-colors hover:text-blue-500 ${location.pathname === '/' ? 'text-blue-500' : 'text-slate-300'}`}>Home</Link>
            <Link to="/explore" className={`text-sm font-semibold transition-colors hover:text-blue-500 ${location.pathname === '/explore' ? 'text-blue-500' : 'text-slate-300'}`}>Explore</Link>
          </div>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="relative hidden lg:block">
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-64 rounded-full bg-slate-900 px-4 py-2 text-sm text-slate-200 border border-slate-800 outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <div className="flex items-center gap-1.5 md:gap-2">
            <div className="flex items-center gap-1 rounded-full bg-yellow-600/10 px-2.5 py-1.5 md:px-3 border border-yellow-600/20">
              <span className="text-[10px] md:text-xs font-bold text-yellow-500">🪙 {coins}</span>
            </div>
            <Link to="/profile" className="h-9 w-9 md:h-10 md:w-10 rounded-full bg-blue-600 p-2 text-white shadow-lg shadow-blue-900/40 hover:scale-105 transition-transform flex items-center justify-center">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5 md:w-6 md:h-6"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

const MobileNav: React.FC = () => {
  const location = useLocation();
  const isReader = location.pathname.startsWith('/read/');
  const isAdmin = location.pathname.startsWith('/admin');
  
  if (isReader || isAdmin) return null;

  const tabs = [
    { path: '/', label: 'Home', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { path: '/explore', label: 'Explore', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
    { path: '/profile', label: 'Bookmarks', icon: 'M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z' },
    { path: '/profile', label: 'Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] block md:hidden bg-slate-950/80 mobile-nav-blur border-t border-slate-800 pb-safe">
      <div className="flex justify-around items-center h-16">
        {tabs.map(tab => {
          const isActive = location.pathname === tab.path;
          return (
            <Link key={tab.label} to={tab.path} className="flex flex-col items-center gap-1">
              <svg className={`w-6 h-6 ${isActive ? 'text-blue-500' : 'text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
              </svg>
              <span className={`text-[10px] font-bold ${isActive ? 'text-blue-500' : 'text-slate-500'}`}>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

const Footer: React.FC = () => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  if (location.pathname.startsWith('/read/') || isAdmin) return null;

  return (
    <footer className="mt-20 border-t border-slate-800 bg-slate-950 py-12 pb-24 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 text-center md:text-left">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="space-y-4">
            <h2 className="font-bebas text-3xl text-blue-500">Manga<span className="text-white">Flow</span></h2>
            <p className="text-sm text-slate-500">Your ultimate destination for high-quality manga and manhwa reading.</p>
          </div>
          <div className="hidden md:block">
            <h4 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Platform</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/admin" className="hover:text-white">Admin Dashboard</Link></li>
              <li><Link to="/" className="hover:text-white">Privacy Policy</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-bold uppercase tracking-widest text-white">Links</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/admin" className="text-blue-500 font-bold">Admin Panel</Link></li>
              <li><Link to="/profile" className="hover:text-white">User Profile</Link></li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-white">Newsletter</h4>
            <div className="flex gap-2">
              <input type="email" placeholder="Email" className="w-full rounded bg-slate-900 p-2 text-xs text-slate-200 outline-none" />
              <button className="rounded bg-blue-600 px-4 py-2 text-xs font-bold text-white">Join</button>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-slate-800 pt-8 text-center text-xs text-slate-600">
          © {new Date().getFullYear()} MangaFlow.
        </div>
      </div>
    </footer>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-slate-950">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl px-4 py-6 flex-1">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/manga/:id" element={<MangaDetailPage />} />
            <Route path="/read/:mangaId/:chapterId" element={<ReaderPage />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/explore" element={<HomePage />} />
          </Routes>
        </main>
        <MobileNav />
        <Footer />
      </div>
    </Router>
  );
};

export default App;
