import { useCallback, useEffect, useState } from 'react';
import { api } from './services/api';
import type { AppView, DonationItem, PlatformStats, UserAccount } from './types';
import { TopNav } from './components/TopNav';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DonorDashboardPage } from './pages/DonorDashboardPage';
import { DonateFoodPage } from './pages/DonateFoodPage';
import { NgoListingsPage } from './pages/NgoListingsPage';
import { TrackingPickupPage } from './pages/TrackingPickupPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const STORAGE_KEY = 'foodshare_current_user';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'register'>('login');
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as UserAccount) : null;
    } catch {
      return null;
    }
  });

  const [donations, setDonations] = useState<DonationItem[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [selectedDonationId, setSelectedDonationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    try {
      const [donationsRes, statsRes] = await Promise.all([api.getDonations(), api.getStats()]);
      setDonations(donationsRes.donations);
      setStats(statsRes);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load platform data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const handleNavigate = (view: AppView, sectionId?: string) => {
    // Route unauthenticated dashboard access smoothly into Auth with quick demo sign-in
    if ((view === 'donor' || view === 'admin') && !user) {
      setAuthInitialMode('login');
      setCurrentView('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setCurrentView(view);
    if (view === 'home' && sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenRegister = () => {
    setAuthInitialMode('register');
    setCurrentView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = (loggedInUser: UserAccount) => {
    setUser(loggedInUser);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(loggedInUser));
    } catch {
      // ignore storage quota failures
    }
    if (currentView === 'auth') {
      if (loggedInUser.role === 'admin') setCurrentView('admin');
      else if (loggedInUser.role === 'ngo') setCurrentView('listings');
      else setCurrentView('donor');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectTracking = (donationId: string) => {
    setSelectedDonationId(donationId);
    setCurrentView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDonationCreated = async (donation: DonationItem) => {
    setSelectedDonationId(donation.id);
    await refreshData();
  };

  const isSidebarWorkspace =
    Boolean(user) &&
    (currentView === 'donor' ||
      currentView === 'donate' ||
      currentView === 'listings' ||
      currentView === 'tracking' ||
      currentView === 'admin');

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF9] text-[#0F1F14]">
      {!isSidebarWorkspace ? (
        <TopNav
          currentView={currentView}
          user={user}
          onNavigate={handleNavigate}
          onOpenRegister={handleOpenRegister}
        />
      ) : null}

      {loadError ? (
        <div className="bg-[#FEF2F2] border-b border-[#FECACA] px-6 py-3 text-sm text-[#991B1B] flex items-center justify-between gap-4">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void refreshData()}
            className="px-3 py-1 text-xs font-semibold bg-white border border-[#FECACA] rounded-md"
          >
            Retry
          </button>
        </div>
      ) : null}

      <main className="flex-1">
        {loading && donations.length === 0 ? (
          <div className="max-w-7xl mx-auto px-6 py-20 space-y-6">
            <div className="h-10 w-72 bg-[#E8EFE9] rounded-lg animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-64 bg-[#E8EFE9] rounded-xl animate-pulse" />
              <div className="h-64 bg-[#E8EFE9] rounded-xl animate-pulse" />
              <div className="h-64 bg-[#E8EFE9] rounded-xl animate-pulse" />
            </div>
          </div>
        ) : null}

        {!loading || donations.length > 0 ? (
          <>
            {currentView === 'home' ? (
              <LandingPage
                user={user}
                donations={donations}
                stats={stats}
                onNavigate={handleNavigate}
                onInspectTracking={handleInspectTracking}
              />
            ) : null}

            {currentView === 'auth' ? (
              <AuthPage
                initialMode={authInitialMode}
                onAuthenticated={handleAuthenticated}
                onCancel={() => handleNavigate('home')}
              />
            ) : null}

            {currentView === 'donor' && user ? (
              <DonorDashboardPage
                user={user}
                donations={donations}
                onRefresh={refreshData}
                onNavigate={handleNavigate}
                onInspectTracking={handleInspectTracking}
                onLogout={handleLogout}
              />
            ) : null}

            {currentView === 'donate' ? (
              <DonateFoodPage
                user={user}
                onAuthenticated={handleAuthenticated}
                onDonationCreated={handleDonationCreated}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
              />
            ) : null}

            {currentView === 'listings' ? (
              <NgoListingsPage
                user={user}
                donations={donations}
                onAuthenticated={handleAuthenticated}
                onRefresh={refreshData}
                onNavigate={handleNavigate}
                onInspectTracking={handleInspectTracking}
                onLogout={handleLogout}
              />
            ) : null}

            {currentView === 'tracking' ? (
              <TrackingPickupPage
                user={user}
                donations={donations}
                selectedDonationId={selectedDonationId}
                onSelectDonation={setSelectedDonationId}
                onRefresh={refreshData}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
              />
            ) : null}

            {currentView === 'admin' && user ? (
              <AdminDashboardPage
                user={user}
                donations={donations}
                stats={stats}
                onRefresh={refreshData}
                onNavigate={handleNavigate}
                onInspectTracking={handleInspectTracking}
                onLogout={handleLogout}
              />
            ) : null}
          </>
        ) : null}
      </main>

      {!isSidebarWorkspace ? <Footer onNavigate={handleNavigate} /> : null}
    </div>
  );
}
