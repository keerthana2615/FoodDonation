import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Download, ExternalLink, Search, Trash2, UserCheck, UserX } from 'lucide-react';
import { api } from '../services/api';
import type {
  AppView,
  DonationItem,
  DonationStatus,
  PlatformStats,
  UserAccount,
  UserStatus,
} from '../types';
import { formatShortTimestamp } from '../utils/format';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { DonationStatusLabel, UserStatusLabel } from '../components/StatusIndicator';

interface AdminDashboardPageProps {
  user: UserAccount;
  donations: DonationItem[];
  stats: PlatformStats | null;
  onRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onInspectTracking: (donationId: string) => void;
  onLogout: () => void;
}

export function AdminDashboardPage({
  user,
  donations,
  stats,
  onRefresh,
  onNavigate,
  onInspectTracking,
  onLogout,
}: AdminDashboardPageProps) {
  const [section, setSection] = useState<'overview' | 'donations' | 'users'>('overview');
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | DonationStatus>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadUsers = async () => {
    setLoadingUsers(true);
    try {
      const { users: fetched } = await api.getUsers();
      setUsers(fetched);
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const filteredDonations = useMemo(() => {
    return donations.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(q) ||
          item.trackingCode.toLowerCase().includes(q) ||
          item.donorOrganization.toLowerCase().includes(q) ||
          (item.claimedByNgoName ?? '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [donations, statusFilter, searchQuery]);

  const handleUserStatusChange = async (targetUser: UserAccount, nextStatus: UserStatus) => {
    setBusyId(targetUser.id);
    setNotice(null);
    try {
      await api.updateUserStatus(targetUser.id, nextStatus);
      await Promise.all([loadUsers(), onRefresh()]);
      setNotice(`${targetUser.organizationName} updated to ${nextStatus}.`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveDonation = async (item: DonationItem) => {
    setBusyId(item.id);
    setNotice(null);
    try {
      await api.deleteDonation(item.id);
      await onRefresh();
      setNotice(`Removed listing ${item.trackingCode} (${item.title}).`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDownloadCsv = () => {
    const header = [
      'Tracking Code',
      'Title',
      'Category',
      'Dietary',
      'Servings',
      'Weight (kg)',
      'Donor Organization',
      'Receiving NGO',
      'Status',
      'City',
      'Created At',
    ];
    const rows = donations.map((d) => [
      d.trackingCode,
      `"${d.title.replace(/"/g, '""')}"`,
      d.category,
      d.dietary,
      String(d.quantityServings),
      String(d.weightKg),
      `"${d.donorOrganization.replace(/"/g, '""')}"`,
      `"${(d.claimedByNgoName ?? 'Unclaimed').replace(/"/g, '""')}"`,
      d.status,
      d.city,
      d.createdAt,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `foodshare-donations-report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const monthlyData = stats?.monthlyImpact ?? [];
  const maxChartVal = Math.max(
    1000,
    ...monthlyData.map((m) => Math.max(m.mealsDonated, m.mealsRescued))
  );

  const navItems: SidebarNavItem[] = [
    {
      id: 'overview',
      label: 'Platform Overview',
      icon: 'admin',
      active: section === 'overview',
      onClick: () => setSection('overview'),
    },
    {
      id: 'donations',
      label: `All Donations (${donations.length})`,
      icon: 'orders',
      active: section === 'donations',
      onClick: () => setSection('donations'),
    },
    {
      id: 'users',
      label: `Partner Verification (${users.filter((u) => u.status === 'Pending').length})`,
      icon: 'users',
      active: section === 'users',
      onClick: () => setSection('users'),
    },
  ];

  return (
    <DashboardShell
      user={user}
      breadcrumb={`FoodShare / Admin Console / ${
        section === 'users'
          ? 'Partner Verification'
          : section === 'donations'
          ? 'Manage Donations'
          : 'Platform Overview'
      }`}
      title="Administrator Operations Console"
      subtitle="Verify NGOs and donors, monitor live food pickups, and audit platform redistribution impact."
      primaryAction={{
        label: 'Download CSV Report',
        onClick: handleDownloadCsv,
      }}
      navItems={navItems}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DCE6DD] border border-[#DCE6DD] rounded-xl overflow-hidden">
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Total Meals Rescued</p>
          <p className="text-2xl font-bold text-[#15803D] mt-1 font-mono tabular-nums">
            {(stats?.totalMealsRescued ?? 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Active Surplus Listings</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {stats?.activeListings ?? 0}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Verified NGO Partners</p>
          <p className="text-2xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
            {stats?.verifiedNgos ?? 0}
          </p>
        </div>
        <div className="bg-white p-5">
          <p className="text-xs font-medium text-[#4B5E51]">Pending Verifications</p>
          <p className="text-2xl font-bold text-[#B45309] mt-1 font-mono tabular-nums">
            {stats?.pendingApprovals ?? users.filter((u) => u.status === 'Pending').length}
          </p>
        </div>
      </div>

      {notice ? (
        <div className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#86EFAC] text-sm text-[#14532D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Monthly Redistribution Chart (Overview) */}
      {section === 'overview' ? (
        <div className="bg-white border border-[#DCE6DD] rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F1F14]">
                Monthly Food Redistribution Volume
              </h2>
              <p className="text-xs text-[#4B5E51] mt-0.5">
                Comparison of total surplus servings listed vs. verified meals delivered to NGOs.
              </p>
            </div>
            <div className="flex items-center gap-5 text-xs text-[#3B5242]">
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#BBF7D0] inline-block" />
                <span>Meals Listed</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#15803D] inline-block" />
                <span>Meals Rescued</span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 gap-4 items-end h-52 pt-4 border-t border-[#E2E8E2]">
            {monthlyData.map((entry) => {
              const donatedPct = Math.round((entry.mealsDonated / maxChartVal) * 100);
              const rescuedPct = Math.round((entry.mealsRescued / maxChartVal) * 100);
              return (
                <div key={entry.month} className="flex flex-col items-center h-full justify-end gap-2">
                  <div className="w-full flex items-end justify-center gap-1.5 flex-1">
                    <div
                      className="w-4 sm:w-6 bg-[#BBF7D0] rounded-t-sm transition-all"
                      style={{ height: `${donatedPct}%` }}
                      title={`${entry.month} Listed: ${entry.mealsDonated.toLocaleString()} meals`}
                    />
                    <div
                      className="w-4 sm:w-6 bg-[#15803D] rounded-t-sm transition-all"
                      style={{ height: `${rescuedPct}%` }}
                      title={`${entry.month} Rescued: ${entry.mealsRescued.toLocaleString()} meals`}
                    />
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-[#0F1F14]">{entry.month}</p>
                    <p className="text-[11px] font-mono tabular-nums text-[#4B5E51]">
                      {entry.mealsRescued.toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Users & NGO Verification Section */}
      {section === 'overview' || section === 'users' ? (
        <div className="bg-white border border-[#DCE6DD] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E2E8E2] flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#0F1F14]">
                Registered Donors, NGOs &amp; Operators
              </h2>
              <p className="text-xs text-[#4B5E51] mt-0.5">
                Approve pending NGO credentials or suspend non-compliant accounts.
              </p>
            </div>
          </div>

          {loadingUsers ? (
            <div className="p-8 text-center text-sm text-[#4B5E51]">Loading partner directory...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8E2] bg-[#FAFBF9] text-xs font-semibold text-[#4B5E51]">
                    <th className="py-3 px-4">Organization</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8E2] text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-[#FAFBF9] transition-colors">
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-[#0F1F14]">{u.organizationName}</p>
                        <p className="text-xs text-[#4B5E51]">
                          {u.registrationId || u.organizationType || 'Platform Hub'}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 uppercase text-xs font-semibold text-[#3B5242]">
                        {u.role}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="text-[#0F1F14]">{u.name}</p>
                        <p className="text-xs text-[#4B5E51]">{u.email}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#3B5242]">{u.city}</td>
                      <td className="py-3.5 px-4">
                        <UserStatusLabel status={u.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {u.id === user.id ? (
                          <span className="text-xs text-[#4B5E51]">Current Session</span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            {u.status !== 'Verified' ? (
                              <button
                                type="button"
                                disabled={busyId === u.id}
                                onClick={() => handleUserStatusChange(u, 'Verified')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-md transition-colors disabled:opacity-50"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Verify</span>
                              </button>
                            ) : null}
                            {u.status !== 'Suspended' ? (
                              <button
                                type="button"
                                disabled={busyId === u.id}
                                onClick={() => handleUserStatusChange(u, 'Suspended')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md transition-colors disabled:opacity-50"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                <span>Suspend</span>
                              </button>
                            ) : null}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : null}

      {/* Master Donations Oversight Table */}
      {section === 'overview' || section === 'donations' ? (
        <div className="bg-white border border-[#DCE6DD] rounded-xl overflow-hidden">
          <div className="p-4 border-b border-[#E2E8E2] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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

            <div className="flex items-center gap-3">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-[#4B5E51] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tracking code, donor, NGO..."
                  aria-label="Search platform donations"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBF9] border border-[#DCE6DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14532D] border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>CSV</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8E2] bg-[#FAFBF9] text-xs font-semibold text-[#4B5E51]">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Batch &amp; Donor</th>
                  <th className="py-3 px-4 text-right">Servings</th>
                  <th className="py-3 px-4">Receiving NGO</th>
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
                        {item.donorOrganization} · {formatShortTimestamp(item.createdAt)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#0F1F14]">
                      {item.quantityServings}
                    </td>
                    <td className="py-3.5 px-4 text-[#3B5242]">
                      {item.claimedByNgoName ?? 'Open Listing'}
                    </td>
                    <td className="py-3.5 px-4">
                      <DonationStatusLabel status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onInspectTracking(item.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#14532D] border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-md"
                        >
                          <span>Track</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleRemoveDonation(item)}
                          aria-label={`Remove ${item.title}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] border border-[#FECACA] hover:bg-[#FEF2F2] rounded-md disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </DashboardShell>
  );
}
