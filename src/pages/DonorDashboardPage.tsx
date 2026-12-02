import { useMemo, useState } from 'react';
import { ExternalLink, Plus, Search, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import type { AppView, DonationItem, DonationStatus, UserAccount } from '../types';
import { formatRelativeExpiry, formatShortTimestamp } from '../utils/format';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { DonationStatusLabel } from '../components/StatusIndicator';

interface DonorDashboardPageProps {
  user: UserAccount;
  donations: DonationItem[];
  onRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onInspectTracking: (donationId: string) => void;
  onLogout: () => void;
}

export function DonorDashboardPage({
  user,
  donations,
  onRefresh,
  onNavigate,
  onInspectTracking,
  onLogout,
}: DonorDashboardPageProps) {
  const [section, setSection] = useState<'overview' | 'donations' | 'pickups'>('overview');
  const [statusFilter, setStatusFilter] = useState<'All' | DonationStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const myDonations = useMemo(() => {
    const owned = donations.filter((d) => d.donorId === user.id);
    return owned.length > 0 || user.role === 'donor' ? owned : donations;
  }, [donations, user.id, user.role]);

  const filteredDonations = useMemo(() => {
    return myDonations.filter((item) => {
      if (section === 'pickups' && item.status !== 'Claimed' && item.status !== 'In Transit') {
        return false;
      }
      if (statusFilter !== 'All' && item.status !== statusFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.trackingCode.toLowerCase().includes(q) ||
          (item.claimedByNgoName ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [myDonations, section, statusFilter, searchQuery]);

  const totalServings = myDonations.reduce((acc, d) => acc + d.quantityServings, 0);
  const activePickups = myDonations.filter(
    (d) => d.status === 'Claimed' || d.status === 'In Transit'
  ).length;
  const deliveredCount = myDonations.filter((d) => d.status === 'Delivered').length;

  const handleCancelDonation = async (id: string) => {
    setBusyId(id);
    setFeedback(null);
    try {
      await api.updateDonationStatus(id, 'Cancelled');
      await onRefresh();
      setFeedback('Donation listing marked as cancelled.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Unable to cancel donation.');
    } finally {
      setBusyId(null);
    }
  };

  const navItems: SidebarNavItem[] = [
    {
      id: 'overview',
      label: 'Donor Overview',
      icon: 'dashboard',
      active: section === 'overview',
      onClick: () => setSection('overview'),
    },
    {
      id: 'donate',
      label: 'Donate Surplus Food',
      icon: 'donate',
      onClick: () => onNavigate('donate'),
    },
    {
      id: 'donations',
      label: 'My Donations',
      icon: 'orders',
      active: section === 'donations',
      onClick: () => setSection('donations'),
    },
    {
      id: 'pickups',
      label: 'Active Pickups',
      icon: 'tracking',
      active: section === 'pickups',
      onClick: () => setSection('pickups'),
    },
  ];

  return (
    <DashboardShell
      user={user}
      breadcrumb={`FoodShare / Donor Workspace / ${
        section === 'pickups' ? 'Active Pickups' : section === 'donations' ? 'My Donations' : 'Overview'
      }`}
      title="Donor Operations Dashboard"
      subtitle={`Manage surplus food batches, view NGO pickup schedules, and share handoff verification PINs for ${user.organizationName}.`}
      primaryAction={{
        label: 'Post New Donation',
        onClick: () => onNavigate('donate'),
      }}
      navItems={navItems}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DCE6DD] border border-[#DCE6DD] rounded-xl overflow-hidden">
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Total Batches Posted</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {myDonations.length}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Servings Shared</p>
          <p className="text-2xl font-bold text-[#15803D] mt-1 font-mono tabular-nums">
            {totalServings.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Active Pickups</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {activePickups}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Completed Deliveries</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {deliveredCount}
          </p>
        </div>
      </div>

      {feedback ? (
        <div className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] text-sm text-[#14532D]">
          {feedback}
        </div>
      ) : null}

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#DCE6DD] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8E2] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F2F6F3] rounded-lg border border-[#DCE6DD]">
            {(['All', 'Available', 'Claimed', 'In Transit', 'Delivered'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === tab
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-[#4B5E51] hover:text-[#0F1F14]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#4B5E51] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, code, or NGO..."
              aria-label="Search donor donations"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBF9] border border-[#DCE6DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>
        </div>

        {filteredDonations.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <p className="text-sm text-[#4B5E51]">
              No donations match the current filter. Post surplus food to make it immediately
              available to local NGOs.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('donate')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Post First Donation</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8E2] bg-[#FAFBF9] text-xs font-semibold text-[#4B5E51]">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Food Batch</th>
                  <th className="py-3 px-4 text-right">Servings</th>
                  <th className="py-3 px-4">NGO &amp; Window</th>
                  <th className="py-3 px-4">Handoff PIN</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8E2] text-sm">
                {filteredDonations.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAFBF9] transition-colors">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#14532D] tabular-nums whitespace-nowrap">
                      {item.trackingCode}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#0F1F14]">{item.title}</p>
                      <p className="text-xs text-[#4B5E51] mt-0.5">
                        {item.category} · {item.dietary} · {formatRelativeExpiry(item.expiresAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F1F14] whitespace-nowrap">
                      {item.quantityServings}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-[#0F1F14] font-medium">
                        {item.claimedByNgoName ?? 'Awaiting NGO claim'}
                      </p>
                      <p className="text-xs text-[#4B5E51] mt-0.5">
                        {item.pickupWindow} · Posted {formatShortTimestamp(item.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#0F1F14] tabular-nums">
                      {item.handoffPin}
                    </td>
                    <td className="py-3.5 px-4">
                      <DonationStatusLabel status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectTracking(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#14532D] border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-md transition-colors"
                        >
                          <span>Track</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                        {item.status === 'Available' ? (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleCancelDonation(item.id)}
                            aria-label={`Cancel ${item.title}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md transition-colors disabled:opacity-50"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
