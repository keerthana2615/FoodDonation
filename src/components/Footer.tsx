import type { AppView } from '../types';

interface FooterProps {
  onNavigate: (view: AppView, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#0F2417] text-[#E6EFE8] border-t border-[#1D3B28]">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="text-xl font-bold tracking-tight text-white font-display focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] rounded"
          >
            FoodShare
          </button>
          <p className="text-sm text-[#B7C9BC] max-w-sm leading-relaxed">
            Smart surplus food donation and redistribution connecting restaurants, hotels, hostels,
            and households with verified NGOs through timed local pickups.
          </p>
          <p className="text-xs text-[#8AA392]">
            Bay Area Redistribution Network · Food Safety Protocol Compliant
          </p>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="text-sm font-semibold text-white">Platform</h3>
          <ul className="space-y-2 text-sm text-[#B7C9BC]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="hover:text-white transition-colors"
              >
                Home
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home', 'about')}
                className="hover:text-white transition-colors"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home', 'how-it-works')}
                className="hover:text-white transition-colors"
              >
                How It Works
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('listings')}
                className="hover:text-white transition-colors"
              >
                NGO Food Listings
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-sm font-semibold text-white">Portals</h3>
          <ul className="space-y-2 text-sm text-[#B7C9BC]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('donate')}
                className="hover:text-white transition-colors"
              >
                Donate Food
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('donor')}
                className="hover:text-white transition-colors"
              >
                Donor Dashboard
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('tracking')}
                className="hover:text-white transition-colors"
              >
                Track Pickup
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="hover:text-white transition-colors"
              >
                Admin Console
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-2 space-y-3">
          <h3 className="text-sm font-semibold text-white">Contact</h3>
          <ul className="space-y-2 text-sm text-[#B7C9BC]">
            <li>ops@foodshare.org</li>
            <li className="tabular-nums">+1 (415) 555-0100</li>
            <li>100 Civic Center Plaza, San Francisco</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#1D3B28]">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8AA392]">
          <span>© 2026 FoodShare Redistribution Network. All rights reserved.</span>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="hover:text-white transition-colors"
            >
              Partner Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracking')}
              className="hover:text-white transition-colors"
            >
              Pickup Verification
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
