import React from 'react';
import { useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Discover } from './pages/Discover';
import { CreateDare } from './pages/CreateDare';
import { Profile } from './pages/Profile';
import { Leaderboard } from './pages/Leaderboard';
import { useState } from 'react';

export default function App() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'home' | 'discover' | 'create' | 'profile' | 'leaderboard'>('home');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Navbar onNavigate={setCurrentPage} currentPage={currentPage} />
        <Auth />
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <Home />;
      case 'discover': return <Discover />;
      case 'create': return <CreateDare onComplete={() => setCurrentPage('home')} />;
      case 'profile': return <Profile />;
      case 'leaderboard': return <Leaderboard />;
      default: return <Home />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 pb-20">
      <Navbar onNavigate={setCurrentPage} currentPage={currentPage} />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {renderPage()}
      </main>
    </div>
  );
}
