import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, MapPin, Search, Truck, Utensils, X } from 'lucide-react';
import { api } from '../services/api';
import type { AppView, DietaryType, DonationItem, FoodCategory, UserAccount } from '../types';
import { formatRelativeExpiry, isExpiringSoon } from '../utils/format';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { ResilientImage } from '../components/ResilientImage';
import { DonationStatusLabel } from '../components/StatusIndicator';

interface NgoListingsPageProps {
  user: UserAccount | null;
  donations: DonationItem[];
  onAuthenticated: (user: UserAccount) => void;
  onRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onInspectTracking: (donationId: string) => void;
  onLogout: () => void;
}

export function NgoListingsPage({
  user,
  donations,
  onAuthenticated,
  onRefresh,
  onNavigate,
  onInspectTracking,
  onLogout,
}: NgoListingsPageProps) {
  const [section, setSection] = useState<'available' | 'claimed' | 'history'>('available');
  const [categoryFilter, setCategoryFilter] = useState<'All' | FoodCategory>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | DietaryType>('All');
  const [sortBy, setSortBy] = useState<'expiry' | 'servings' | 'newest'>('expiry');
  const [searchQuery, setSearchQuery] = useState('');

  const [claimingItem, setClaimingItem] = useState<DonationItem | null>(null);
  const [volunteerName, setVolunteerName] = useState('Mateo Alvarez');
  const [volunteerPhone, setVolunteerPhone] = useState('+1 (415) 555-0211');
  const [vehicleInfo, setVehicleInfo] = useState('Refrigerated Van · Plate 7KFS902');
  const [estimatedArrival, setEstimatedArrival] = useState('25 mins');
  const [submittingClaim, setSubmittingClaim] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<{ id: string; title: string } | null>(null);

  const handleUseDemoNgo = async () => {
    try {
      const { user: demoNgo } = await api.login('ngo@hopekitchen.org', 'password123');
      onAuthenticated(demoNgo);
    } catch {
      // handled cleanly by UI if needed
    }
  };

  const filteredDonations = useMemo(() => {
    const base = donations.filter((item) => {
      if (section === 'available' && item.status !== 'Available') return false;
      if (
        section === 'claimed' &&
        !((item.status === 'Claimed' || item.status === 'In Transit') && (!user || user.role !== 'ngo' || item.claimedByNgoId === user.id))
      ) {
        return false;
      }
      if (
        section === 'history' &&
        !(item.status === 'Delivered' && (!user || user.role !== 'ngo' || item.claimedByNgoId === user.id))
      ) {
        return false;
      }
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (dietaryFilter !== 'All' && item.dietary !== dietaryFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.donorOrganization.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.trackingCode.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...base].sort((a, b) => {
      if (sortBy === 'expiry') {
        return new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime();
      }
      if (sortBy === 'servings') {
        return b.quantityServings - a.quantityServings;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [donations, section, categoryFilter, dietaryFilter, searchQuery, sortBy, user]);

  const availableCount = donations.filter((d) => d.status === 'Available').length;
  const activeClaimedCount = donations.filter(
    (d) =>
      (d.status === 'Claimed' || d.status === 'In Transit') &&
      (!user || user.role !== 'ngo' || d.claimedByNgoId === user.id)
  ).length;
  const totalAvailableServings = donations
    .filter((d) => d.status === 'Available')
    .reduce((acc, d) => acc + d.quantityServings, 0);

  const handleOpenClaim = (item: DonationItem) => {
    if (!user) {
      setClaimError('Please sign in as an NGO or click "Use Demo NGO Account" to claim batches.');
      return;
    }
    setClaimError(null);
    setClaimingItem(item);
  };

  const handleConfirmClaim = async (e: FormEvent) => {
    e.preventDefault();
    if (!claimingItem || !user) return;
    setSubmittingClaim(true);
    setClaimError(null);
    try {
      const { donation } = await api.claimDonation(claimingItem.id, {
        ngoId: user.id,
        ngoName: user.role === 'ngo' ? user.organizationName : 'HopeKitchen Community Relief',
        volunteerName,
        volunteerPhone,
        vehicleInfo,
        estimatedArrival,
      });
      await onRefresh();
      setSuccessNotice({ id: donation.id, title: donation.title });
      setClaimingItem(null);
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Unable to claim this donation.');
    } finally {
      setSubmittingClaim(false);
    }
  };

  const body = (
    <div className="space-y-6">
      {!user ? (
        <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#14532D]">
              Browsing Live Surplus Marketplace
            </p>
            <p className="text-xs text-[#3B5242] mt-0.5">
              Sign in as a verified NGO partner to claim batches and schedule volunteer pickups.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleUseDemoNgo}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
            >
              Use Demo NGO Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="px-3.5 py-2 text-xs font-semibold text-[#14532D] bg-white border border-[#C6D8C8] hover:bg-[#FAFBF9] rounded-lg transition-colors whitespace-nowrap"
            >
              Partner Login
            </button>
          </div>
        </div>
      ) : null}

      {/* Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-[#DCE6DD] border border-[#DCE6DD] rounded-xl overflow-hidden">
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Available Surplus Batches</p>
          <p className="text-2xl font-bold text-[#15803D] mt-1 font-mono tabular-nums">
            {availableCount}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Ready Servings Available</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {totalAvailableServings.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Active NGO Pickups</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {activeClaimedCount}
          </p>
        </div>
      </div>

      {successNotice ? (
        <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0" />
            <p className="text-sm text-[#14532D]">
              Claimed <strong>{successNotice.title}</strong>. Volunteer assignment is recorded and
              ready for dispatch tracking.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onInspectTracking(successNotice.id)}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Open Pickup Tracker
          </button>
        </div>
      ) : null}

      {claimError && !claimingItem ? (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          {claimError}
        </div>
      ) : null}

      {/* Filter Controls */}
      <div className="bg-white border border-[#DCE6DD] rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F6F3] rounded-lg border border-[#DCE6DD]">
            {(
              [
                'All',
                'Cooked Meals',
                'Fresh Produce',
                'Bakery & Bread',
                'Packaged & Dry Goods',
              ] as const
            ).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-[#4B5E51] hover:text-[#0F1F14]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-4 h-4 text-[#4B5E51] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search food, donor, city..."
                aria-label="Search food listings"
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBF9] border border-[#DCE6DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <select
              aria-label="Filter by dietary type"
              value={dietaryFilter}
              onChange={(e) => setDietaryFilter(e.target.value as 'All' | DietaryType)}
              className="px-3 py-2 text-xs font-medium bg-[#FAFBF9] border border-[#DCE6DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              <option value="All">All Dietary Types</option>
              <option value="Vegetarian">Vegetarian</option>
              <option value="Vegan">Vegan</option>
              <option value="Halal">Halal</option>
              <option value="Mixed / Contains Dairy">Mixed / Contains Dairy</option>
            </select>

            <select
              aria-label="Sort listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'expiry' | 'servings' | 'newest')}
              className="px-3 py-2 text-xs font-medium bg-[#FAFBF9] border border-[#DCE6DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            >
              <option value="expiry">Expiring Soonest</option>
              <option value="servings">Largest Quantity</option>
              <option value="newest">Newest Posted</option>
            </select>
          </div>
        </div>

        {!user ? (
          <div className="flex items-center gap-4 pt-2 border-t border-[#E2E8E2] text-xs font-semibold">
            <button
              type="button"
              onClick={() => setSection('available')}
              className={section === 'available' ? 'text-[#15803D] underline underline-offset-4' : 'text-[#4B5E51]'}
            >
              Available ({availableCount})
            </button>
            <button
              type="button"
              onClick={() => setSection('claimed')}
              className={section === 'claimed' ? 'text-[#15803D] underline underline-offset-4' : 'text-[#4B5E51]'}
            >
              Active Pickups ({activeClaimedCount})
            </button>
            <button
              type="button"
              onClick={() => setSection('history')}
              className={section === 'history' ? 'text-[#15803D] underline underline-offset-4' : 'text-[#4B5E51]'}
            >
              Delivered History
            </button>
          </div>
        ) : null}
      </div>

      {/* Listings Grid */}
      {filteredDonations.length === 0 ? (
        <div className="bg-white border border-[#DCE6DD] rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#0F1F14]">No food listings match your filter</p>
          <p className="text-sm text-[#4B5E51]">
            Try clearing your category or dietary filter, or check active pickups.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('All');
              setDietaryFilter('All');
              setSearchQuery('');
            }}
            className="px-4 py-2 text-xs font-semibold text-[#14532D] border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredDonations.map((item) => {
            const urgent = item.status === 'Available' && isExpiringSoon(item.expiresAt);
            return (
              <article
                key={item.id}
                className="bg-white border border-[#DCE6DD] rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EEF5EF]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                    fallbackLabel={item.category}
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#4B5E51]">
                      <span className="truncate">
                        {item.category} · {item.dietary}
                      </span>
                      <DonationStatusLabel status={item.status} />
                    </div>

                    <h3 className="text-lg font-bold text-[#0F1F14] leading-snug">{item.title}</h3>

                    <p className="text-xs font-medium text-[#3B5242]">
                      {item.donorOrganization} ({item.donorType}) ·{' '}
                      <span className="font-mono">{item.trackingCode}</span>
                    </p>

                    <p className="text-sm text-[#4B5E51] line-clamp-2">{item.description}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E2E8E2] space-y-2 text-xs text-[#3B5242]">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold">
                        <Utensils className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>
                          {item.quantityServings} servings ({item.weightKg} kg)
                        </span>
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-mono tabular-nums ${
                          urgent ? 'text-[#B91C1C] font-semibold' : 'text-[#B45309]'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{formatRelativeExpiry(item.expiresAt)}</span>
                      </span>
                    </div>

                    <p className="text-[#4B5E51] truncate">
                      Storage: {item.storage} · Window: {item.pickupWindow}
                    </p>

                    <div className="flex items-center gap-1.5 text-[#4B5E51] truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-[#15803D]" />
                      <span className="truncate">
                        {item.pickupAddress}, {item.city}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    {item.status === 'Available' ? (
                      <button
                        type="button"
                        onClick={() => handleOpenClaim(item)}
                        className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors"
                      >
                        Claim Donation
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onInspectTracking(item.id)}
                        className="flex-1 py-2.5 px-4 text-xs font-semibold text-white bg-[#14532D] hover:bg-[#0F2417] rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Track Pickup</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onInspectTracking(item.id)}
                      className="py-2.5 px-3 text-xs font-semibold text-[#14532D] border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg transition-colors"
                    >
                      Timeline
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Claim Pickup Modal */}
      {claimingItem ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-modal-title"
        >
          <div className="bg-white border border-[#DCE6DD] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8E2]">
              <div>
                <p className="text-xs font-semibold text-[#15803D]">
                  Confirm NGO Claim · {claimingItem.trackingCode}
                </p>
                <h2 id="claim-modal-title" className="text-lg font-bold text-[#0F1F14] mt-0.5">
                  {claimingItem.title}
                </h2>
                <p className="text-xs text-[#4B5E51] mt-1">
                  {claimingItem.quantityServings} servings · {claimingItem.donorOrganization} ·{' '}
                  {claimingItem.pickupAddress}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClaimingItem(null)}
                aria-label="Close claim dialog"
                className="p-1.5 text-[#4B5E51] hover:text-[#0F1F14]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {claimError ? (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                {claimError}
              </div>
            ) : null}

            <form onSubmit={handleConfirmClaim} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="claim-volunteer"
                    className="block text-xs font-semibold text-[#0F1F14]"
                  >
                    Volunteer / Driver Name
                  </label>
                  <input
                    id="claim-volunteer"
                    type="text"
                    required
                    value={volunteerName}
                    onChange={(e) => setVolunteerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="claim-phone" className="block text-xs font-semibold text-[#0F1F14]">
                    Driver Contact Phone
                  </label>
                  <input
                    id="claim-phone"
                    type="tel"
                    required
                    value={volunteerPhone}
                    onChange={(e) => setVolunteerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="claim-vehicle"
                    className="block text-xs font-semibold text-[#0F1F14]"
                  >
                    Vehicle &amp; Cold Chain
                  </label>
                  <input
                    id="claim-vehicle"
                    type="text"
                    required
                    value={vehicleInfo}
                    onChange={(e) => setVehicleInfo(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="claim-eta" className="block text-xs font-semibold text-[#0F1F14]">
                    Estimated Arrival
                  </label>
                  <select
                    id="claim-eta"
                    value={estimatedArrival}
                    onChange={(e) => setEstimatedArrival(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  >
                    <option value="15 mins">15 mins</option>
                    <option value="25 mins">25 mins</option>
                    <option value="40 mins">40 mins</option>
                    <option value="60 mins">60 mins</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E2E8E2]">
                <button
                  type="button"
                  onClick={() => setClaimingItem(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#3B5242] hover:text-[#0F1F14]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingClaim}
                  className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
                >
                  {submittingClaim ? 'Reserving Batch...' : 'Confirm & Reserve Pickup'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );

  if (user) {
    const navItems: SidebarNavItem[] = [
      {
        id: 'available',
        label: `Available Surplus (${availableCount})`,
        icon: 'listings',
        active: section === 'available',
        onClick: () => setSection('available'),
      },
      {
        id: 'claimed',
        label: `My Claimed Pickups (${activeClaimedCount})`,
        icon: 'tracking',
        active: section === 'claimed',
        onClick: () => setSection('claimed'),
      },
      {
        id: 'history',
        label: 'Delivered History',
        icon: 'orders',
        active: section === 'history',
        onClick: () => setSection('history'),
      },
      ...(user.role === 'admin'
        ? [
            {
              id: 'admin',
              label: 'Admin Console',
              icon: 'admin' as const,
              onClick: () => onNavigate('admin'),
            },
          ]
        : user.role === 'donor'
        ? [
            {
              id: 'donor',
              label: 'Donor Dashboard',
              icon: 'dashboard' as const,
              onClick: () => onNavigate('donor'),
            },
          ]
        : []),
    ];

    return (
      <DashboardShell
        user={user}
        breadcrumb={`FoodShare / NGO Workspace / ${
          section === 'claimed'
            ? 'Claimed Pickups'
            : section === 'history'
            ? 'Delivered History'
            : 'Available Food Listings'
        }`}
        title="NGO Food Rescue Listings"
        subtitle="Filter fresh surplus donations by category, dietary profile, and expiration urgency."
        primaryAction={{
          label: 'Track Active Pickups',
          onClick: () => onNavigate('tracking'),
        }}
        navItems={navItems}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        {body}
      </DashboardShell>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
      <div className="pb-5 border-b border-[#E2E8E2]">
        <p className="text-xs font-semibold text-[#15803D]">NGO Marketplace</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F1F14] mt-1">
          Live Surplus Food Listings
        </h1>
        <p className="text-sm text-[#4B5E51] mt-1">
          Explore real-time food donations from local restaurants, hotels, hostels, and bakeries.
        </p>
      </div>
      {body}
    </div>
  );
}
