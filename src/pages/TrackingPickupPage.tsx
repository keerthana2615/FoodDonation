import { useMemo, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  KeyRound,
  MapPin,
  Phone,
  Search,
  Truck,
  UserCheck,
} from 'lucide-react';
import { api } from '../services/api';
import type { AppView, DonationItem, UserAccount } from '../types';
import { formatRelativeExpiry, formatShortTimestamp } from '../utils/format';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { DonationStatusLabel } from '../components/StatusIndicator';

interface TrackingPickupPageProps {
  user: UserAccount | null;
  donations: DonationItem[];
  selectedDonationId: string | null;
  onSelectDonation: (id: string) => void;
  onRefresh: () => Promise<void>;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export function TrackingPickupPage({
  user,
  donations,
  selectedDonationId,
  onSelectDonation,
  onRefresh,
  onNavigate,
  onLogout,
}: TrackingPickupPageProps) {
  const [searchCode, setSearchCode] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleList = useMemo(() => {
    const q = searchCode.trim().toLowerCase();
    return donations.filter((d) => {
      if (!q) return true;
      return (
        d.trackingCode.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.donorOrganization.toLowerCase().includes(q) ||
        (d.claimedByNgoName ?? '').toLowerCase().includes(q)
      );
    });
  }, [donations, searchCode]);

  const activeDonation = useMemo(() => {
    return (
      donations.find((d) => d.id === selectedDonationId) ||
      donations.find((d) => d.status === 'In Transit' || d.status === 'Claimed') ||
      donations[0] ||
      null
    );
  }, [donations, selectedDonationId]);

  const handleDispatchVolunteer = async () => {
    if (!activeDonation) return;
    setUpdating(true);
    setError(null);
    setFeedback(null);
    try {
      await api.updateDonationStatus(activeDonation.id, 'In Transit');
      await onRefresh();
      setFeedback('Volunteer marked as dispatched and en route to donor kitchen.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update dispatch status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleCompleteDelivery = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeDonation) return;
    setUpdating(true);
    setError(null);
    setFeedback(null);
    try {
      await api.updateDonationStatus(activeDonation.id, 'Delivered', pinInput);
      await onRefresh();
      setPinInput('');
      setFeedback(
        `Pickup & delivery confirmed for ${activeDonation.trackingCode}. Meals credited to platform impact.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify handoff PIN.');
    } finally {
      setUpdating(false);
    }
  };

  const completedSteps = activeDonation
    ? activeDonation.timeline.filter((t) => t.completed).length
    : 0;
  const routePercent =
    activeDonation?.status === 'Delivered'
      ? 100
      : activeDonation?.status === 'In Transit'
      ? 68
      : activeDonation?.status === 'Claimed'
      ? 35
      : 10;

  const content = (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Donation Selector Queue */}
      <div className="lg:col-span-4 bg-white border border-[#DCE6DD] rounded-xl overflow-hidden">
        <div className="p-4 border-b border-[#E2E8E2] space-y-3">
          <h2 className="text-sm font-bold text-[#0F1F14]">Select Donation to Track</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-[#4B5E51] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              placeholder="Search code (FS-2041) or donor..."
              aria-label="Search tracking code"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAFBF9] border border-[#DCE6DD] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>
        </div>

        <div className="divide-y divide-[#E2E8E2] max-h-[540px] overflow-y-auto">
          {visibleList.length === 0 ? (
            <p className="p-6 text-xs text-[#4B5E51] text-center">No matching tracking records.</p>
          ) : (
            visibleList.map((item) => {
              const isSelected = activeDonation?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setError(null);
                    setFeedback(null);
                    onSelectDonation(item.id);
                  }}
                  className={`w-full text-left p-4 transition-colors ${
                    isSelected ? 'bg-[#F0FDF4]' : 'hover:bg-[#FAFBF9]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#14532D] tabular-nums">
                      {item.trackingCode}
                    </span>
                    <DonationStatusLabel status={item.status} />
                  </div>
                  <p className="text-sm font-semibold text-[#0F1F14] mt-1 truncate">{item.title}</p>
                  <p className="text-xs text-[#4B5E51] mt-0.5 truncate">
                    {item.donorOrganization} → {item.claimedByNgoName ?? 'Open Listing'}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Detailed Live Tracking Canvas */}
      <div className="lg:col-span-8 space-y-6">
        {!activeDonation ? (
          <div className="bg-white border border-[#DCE6DD] rounded-xl p-10 text-center text-sm text-[#4B5E51]">
            No donations available to track yet.
          </div>
        ) : (
          <>
            {error ? (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
              >
                {error}
              </div>
            ) : null}

            {feedback ? (
              <div className="p-3.5 rounded-lg bg-[#F0FDF4] border border-[#86EFAC] text-sm text-[#14532D] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#15803D]" />
                <span>{feedback}</span>
              </div>
            ) : null}

            {/* Header Summary + Route Schematic */}
            <div className="bg-white border border-[#DCE6DD] rounded-xl p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E2E8E2]">
                <div>
                  <div className="flex items-center gap-3 text-xs text-[#4B5E51]">
                    <span className="font-mono font-bold text-[#14532D] tabular-nums">
                      {activeDonation.trackingCode}
                    </span>
                    <span>·</span>
                    <span>
                      {activeDonation.quantityServings} servings ({activeDonation.weightKg} kg)
                    </span>
                    <span>·</span>
                    <span>{activeDonation.storage}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F1F14] mt-1">
                    {activeDonation.title}
                  </h2>
                </div>
                <DonationStatusLabel status={activeDonation.status} />
              </div>

              {/* Clean SVG Route Progress Schematic */}
              <div className="bg-[#FAFBF9] border border-[#E2E8E2] rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#4B5E51]">
                  <span>
                    Stage {completedSteps} of 4 · Pickup Window: {activeDonation.pickupWindow}
                  </span>
                  <span className="font-mono tabular-nums text-[#B45309]">
                    Shelf-life: {formatRelativeExpiry(activeDonation.expiresAt)}
                  </span>
                </div>

                <div className="relative pt-2 pb-1">
                  <div className="h-2 w-full bg-[#DCE6DD] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#15803D] transition-all duration-300"
                      style={{ width: `${routePercent}%` }}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <p className="font-semibold text-[#0F1F14] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>Origin Donor</span>
                      </p>
                      <p className="text-[#4B5E51] mt-0.5">{activeDonation.donorOrganization}</p>
                      <p className="text-[#4B5E51]">{activeDonation.pickupAddress}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F1F14] flex items-center gap-1.5">
                        <Truck className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>Assigned Courier</span>
                      </p>
                      <p className="text-[#4B5E51] mt-0.5">
                        {activeDonation.volunteerName ?? 'Pending NGO Assignment'}
                      </p>
                      <p className="text-[#4B5E51]">
                        {activeDonation.vehicleInfo ?? 'Courier vehicle unassigned'}
                      </p>
                    </div>
                    <div>
                      <p className="font-semibold text-[#0F1F14] flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>Receiving NGO</span>
                      </p>
                      <p className="text-[#4B5E51] mt-0.5">
                        {activeDonation.claimedByNgoName ?? 'Awaiting NGO Claim'}
                      </p>
                      <p className="text-[#4B5E51]">
                        {activeDonation.estimatedArrival
                          ? `ETA: ${activeDonation.estimatedArrival}`
                          : 'Dispatch upon claim'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4-Stage Operational Timeline */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#0F1F14]">Chain of Custody Timeline</h3>
                <ol className="space-y-4">
                  {activeDonation.timeline.map((event) => (
                    <li
                      key={event.step}
                      className="flex items-start gap-4 pb-4 border-b border-[#E2E8E2] last:border-b-0 last:pb-0"
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5 ${
                          event.completed
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#EEF5EF] text-[#4B5E51] border border-[#DCE6DD]'
                        }`}
                      >
                        {event.step}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <p
                            className={`text-sm font-semibold ${
                              event.completed ? 'text-[#0F1F14]' : 'text-[#4B5E51]'
                            }`}
                          >
                            {event.title}
                          </p>
                          <span className="text-xs font-mono tabular-nums text-[#4B5E51] inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatShortTimestamp(event.timestamp)}</span>
                          </span>
                        </div>
                        <p className="text-xs text-[#4B5E51] mt-1 leading-relaxed">
                          {event.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Interactive Pickup & Handoff Controls */}
            <div className="bg-white border border-[#DCE6DD] rounded-xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-[#0F1F14]">
                    Pickup Dispatch &amp; Handoff Verification
                  </h3>
                  <p className="text-xs text-[#4B5E51] mt-0.5">
                    Update live pickup milestones or verify the donor&apos;s 4-digit handoff PIN.
                  </p>
                </div>

                <div className="text-xs text-[#3B5242] font-mono tabular-nums">
                  Donor PIN: <strong>{activeDonation.handoffPin}</strong>
                </div>
              </div>

              {activeDonation.status === 'Available' ? (
                <div className="p-4 rounded-lg bg-[#FAFBF9] border border-[#E2E8E2] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs text-[#4B5E51]">
                    This surplus batch has not yet been claimed by an NGO.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('listings')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Claim in NGO Listings
                  </button>
                </div>
              ) : null}

              {activeDonation.status === 'Claimed' ? (
                <div className="p-4 rounded-lg bg-[#F0FDF4] border border-[#BBF7D0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="text-xs text-[#14532D] space-y-1">
                    <p className="font-semibold">
                      Volunteer {activeDonation.volunteerName} is assigned for pickup.
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-[#3B5242]">
                      <Phone className="w-3.5 h-3.5" />
                      <span>{activeDonation.volunteerPhone}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={updating}
                    onClick={handleDispatchVolunteer}
                    className="px-4 py-2.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
                  >
                    {updating ? 'Updating...' : 'Confirm Volunteer Dispatched'}
                  </button>
                </div>
              ) : null}

              {activeDonation.status === 'In Transit' ? (
                <form
                  onSubmit={handleCompleteDelivery}
                  className="p-4 rounded-lg bg-[#FAFBF9] border border-[#DCE6DD] flex flex-col sm:flex-row sm:items-end justify-between gap-4"
                >
                  <div className="flex-1 space-y-1.5">
                    <label
                      htmlFor="handoff-pin"
                      className="block text-xs font-semibold text-[#0F1F14] flex items-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-[#15803D]" />
                      <span>Enter Donor 4-Digit Handoff PIN to Confirm Delivery</span>
                    </label>
                    <input
                      id="handoff-pin"
                      type="text"
                      required
                      maxLength={4}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder={`Enter PIN (${activeDonation.handoffPin})`}
                      className="w-full sm:w-64 px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={updating}
                    className="px-5 py-2.5 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
                  >
                    {updating ? 'Verifying...' : 'Verify PIN & Complete Delivery'}
                  </button>
                </form>
              ) : null}

              {activeDonation.status === 'Delivered' ? (
                <div className="p-4 rounded-lg bg-[#F0FDF4] border border-[#86EFAC] text-xs text-[#14532D] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span>
                    Completed on {formatShortTimestamp(activeDonation.deliveredAt)} ·{' '}
                    {activeDonation.quantityServings} meals successfully delivered to{' '}
                    {activeDonation.claimedByNgoName}.
                  </span>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );

  if (user) {
    const navItems: SidebarNavItem[] = [
      {
        id: 'tracking',
        label: 'Live Pickup Tracker',
        icon: 'tracking',
        active: true,
        onClick: () => onNavigate('tracking'),
      },
      {
        id: 'workspace',
        label:
          user.role === 'admin'
            ? 'Admin Overview'
            : user.role === 'ngo'
            ? 'NGO Food Listings'
            : 'Donor Dashboard',
        icon: 'dashboard',
        onClick: () =>
          onNavigate(user.role === 'admin' ? 'admin' : user.role === 'ngo' ? 'listings' : 'donor'),
      },
      {
        id: 'donate',
        label: 'Donate Surplus Food',
        icon: 'donate',
        onClick: () => onNavigate('donate'),
      },
    ];

    return (
      <DashboardShell
        user={user}
        breadcrumb={`FoodShare / Pickup Tracking / ${activeDonation?.trackingCode ?? 'Queue'}`}
        title="Donation Tracking & Pickup"
        subtitle="Monitor real-time courier dispatch, route status, and PIN-verified food handoffs."
        primaryAction={{
          label: 'Browse Surplus Food',
          onClick: () => onNavigate('listings'),
        }}
        navItems={navItems}
        onNavigate={onNavigate}
        onLogout={onLogout}
      >
        {content}
      </DashboardShell>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10 space-y-6">
      <div className="pb-5 border-b border-[#E2E8E2]">
        <p className="text-xs font-semibold text-[#15803D]">Logistics &amp; Chain of Custody</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F1F14] mt-1">
          Donation Tracking &amp; Pickup
        </h1>
        <p className="text-sm text-[#4B5E51] mt-1">
          Track active food rescues from donor listing to NGO delivery confirmation.
        </p>
      </div>
      {content}
    </div>
  );
}
