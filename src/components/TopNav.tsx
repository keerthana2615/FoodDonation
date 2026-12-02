import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppView, UserAccount } from '../types';

interface TopNavProps {
  currentView: AppView;
  user: UserAccount | null;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onOpenRegister: () => void;
}

export function TopNav({ currentView, user, onNavigate, onOpenRegister }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardView: AppView =
    user?.role === 'admin' ? 'admin' : user?.role === 'ngo' ? 'listings' : 'donor';

  const handleLink = (view: AppView, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#E2E8E2]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLink('home');
          }}
          className="text-xl font-bold tracking-tight text-[#14532D] font-display whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded"
        >
          FoodShare
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3B5242]"
        >
          <button
            type="button"
            onClick={() => handleLink('home')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline underline-offset-4 ${
              currentView === 'home' ? 'text-[#14532D] font-semibold' : ''
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'about')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline underline-offset-4"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline underline-offset-4"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLink('listings')}
            className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline underline-offset-4 ${
              currentView === 'listings' ? 'text-[#14532D] font-semibold' : ''
            }`}
          >
            Browse Food
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => handleLink('tracking')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline underline-offset-4 ${
                currentView === 'tracking' ? 'text-[#14532D] font-semibold' : ''
              }`}
            >
              Track Pickup
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleLink('auth')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline underline-offset-4 ${
                currentView === 'auth' ? 'text-[#14532D] font-semibold' : ''
              }`}
            >
              Login
            </button>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleLink(dashboardView)}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
            >
              Open Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenRegister();
              }}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
            >
              Register
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCE6DD] text-[#14532D] hover:bg-[#F0FDF4] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="md:hidden bg-white border-t border-[#E2E8E2] px-6 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#14532D]"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'about')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#3B5242]"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleLink('home', 'how-it-works')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#3B5242]"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleLink('listings')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#3B5242]"
          >
            Browse Food
          </button>
          <button
            type="button"
            onClick={() => handleLink('tracking')}
            className="block w-full text-left py-2.5 text-sm font-medium text-[#3B5242]"
          >
            Track Pickup
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => handleLink(dashboardView)}
              className="mt-2 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg"
            >
              Open Dashboard
            </button>
          ) : (
            <div className="pt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleLink('auth')}
                className="py-2.5 px-4 text-sm font-semibold text-[#14532D] border border-[#C6D8C8] rounded-lg"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenRegister();
                }}
                className="py-2.5 px-4 text-sm font-semibold text-white bg-[#15803D] rounded-lg"
              >
                Register
              </button>
            </div>
          )}
        </div>
      ) : null}
    </header>
  );
}
