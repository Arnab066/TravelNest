import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider, useToast } from './context/ToastContext';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import ListingDetail from './pages/ListingDetail';
import HostDashboard from './pages/HostDashboard';
import CreateListing from './pages/CreateListing';
import GuestTrips from './pages/GuestTrips';
import './index.css';

function AppContent() {
  const { user, loading, becomeHost } = useAuth();
  const toast = useToast();

  // Views: 'home' | 'detail' | 'trips' | 'host-dashboard' | 'create-listing'
  const [view, setView] = useState('home');
  const [selectedListingId, setSelectedListingId] = useState(null);
  const [editingListing, setEditingListing] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [searchParams, setSearchParams] = useState({
    location: '',
    checkIn: '',
    checkOut: '',
    guests: '',
    adults: 1,
    children: 0
  });

  const handleSearch = (params) => {
    setSearchParams(params);
    setView('home');
  };

  const handleStartHosting = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    if (!user.isHost) {
      const res = await becomeHost();
      if (res.success) {
        toast.success('Host Mode activated!');
      }
    }
    setEditingListing(null);
    setView('create-listing');
  };

  const handleViewListing = (id) => {
    setSelectedListingId(id);
    setView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 rounded-full border-4 border-neutral-200 border-t-[#FF385C] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-900">
      <Navbar
        view={view}
        setView={setView}
        searchParams={searchParams}
        onSearch={handleSearch}
        onOpenAuth={() => setAuthModalOpen(true)}
        onStartHosting={handleStartHosting}
      />

      <main className="flex-1">
        {view === 'home' && (
          <Home
            searchParams={searchParams}
            setView={setView}
            setSelectedListingId={setSelectedListingId}
          />
        )}

        {view === 'detail' && (
          <ListingDetail
            listingId={selectedListingId}
            setView={setView}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        )}

        {view === 'trips' &&
          (user ? (
            <GuestTrips setView={setView} onViewListing={handleViewListing} />
          ) : (
            <AuthPrompt onOpenAuth={() => setAuthModalOpen(true)} label="view your trips" />
          ))}

        {view === 'host-dashboard' &&
          (user ? (
            <HostDashboard
              setView={setView}
              onEditListing={setEditingListing}
              onViewListing={handleViewListing}
            />
          ) : (
            <AuthPrompt onOpenAuth={() => setAuthModalOpen(true)} label="access the Host Dashboard" />
          ))}

        {view === 'create-listing' &&
          (user ? (
            <CreateListing
              editingListing={editingListing}
              setView={setView}
              onComplete={() => setEditingListing(null)}
            />
          ) : (
            <AuthPrompt onOpenAuth={() => setAuthModalOpen(true)} label="list a property" />
          ))}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-neutral-200 bg-neutral-50 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="font-semibold text-neutral-800">
            © {new Date().getFullYear()} TravelNest · Two-Sided Vacation Rental Platform
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => setView('home')} className="hover:text-neutral-900 cursor-pointer">
              Explore Stays
            </button>
            <button onClick={handleStartHosting} className="hover:text-neutral-900 cursor-pointer">
              Host Your Home
            </button>
            <button
              onClick={() => (user ? setView('trips') : setAuthModalOpen(true))}
              className="hover:text-neutral-900 cursor-pointer"
            >
              My Trips
            </button>
          </div>
        </div>
      </footer>

      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}

function AuthPrompt({ onOpenAuth, label }) {
  return (
    <div className="max-w-md mx-auto text-center py-24 px-6">
      <h2 className="text-2xl font-bold text-neutral-900">Sign in required</h2>
      <p className="text-sm text-neutral-500 mt-2">
        Please sign in to your TravelNest account to {label}.
      </p>
      <button
        onClick={onOpenAuth}
        className="mt-6 px-6 py-3 rounded-xl bg-[#FF385C] hover:bg-[#E01E4B] text-white text-sm font-bold shadow-sm cursor-pointer"
      >
        Sign In
      </button>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ToastProvider>
  );
}
