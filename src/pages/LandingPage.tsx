import { ArrowRight, Clock, MapPin, ShieldCheck, Truck, Utensils } from 'lucide-react';
import { GENERATED_IMAGES } from '../constants/assets';
import type { AppView, DonationItem, PlatformStats, UserAccount } from '../types';
import { formatRelativeExpiry } from '../utils/format';
import { ResilientImage } from '../components/ResilientImage';
import { DonationStatusLabel } from '../components/StatusIndicator';

interface LandingPageProps {
  user: UserAccount | null;
  donations: DonationItem[];
  stats: PlatformStats | null;
  onNavigate: (view: AppView, sectionId?: string) => void;
  onInspectTracking: (donationId: string) => void;
}

export function LandingPage({
  user,
  donations,
  stats,
  onNavigate,
  onInspectTracking,
}: LandingPageProps) {
  const availablePreview = donations.filter((d) => d.status === 'Available').slice(0, 3);

  return (
    <div className="bg-[#FAFBF9]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-12 pb-10 lg:pt-16 lg:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-[#15803D]">
              Smart Food Donation &amp; Redistribution Network
            </p>
            <h1
              className="text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#0F1F14]"
              style={{ textWrap: 'balance' }}
            >
              Share Food, Spread Happiness.
            </h1>
            <p className="text-base sm:text-lg text-[#3B5242] leading-relaxed max-w-xl">
              FoodShare connects restaurants, hotels, hostels, and individuals with verified NGOs to
              rescue fresh surplus food before it goes to waste—coordinating hygienic packaging and
              timed local pickups in minutes.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('donate')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
              >
                <span>Donate Surplus Food</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('listings')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#14532D] bg-white hover:bg-[#F0FDF4] border border-[#C6D8C8] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse NGO Listings</span>
              </button>
            </div>

            <p className="text-xs text-[#4B5E51] pt-1">
              {user
                ? `Signed in as ${user.organizationName} (${user.role.toUpperCase()})`
                : 'Serving restaurants, hostels, hotels, bakeries, and community shelters across the Bay Area.'}
            </p>
          </div>

          <div className="lg:col-span-6 min-h-[280px] lg:min-h-[420px]">
            <div className="h-full w-full overflow-hidden rounded-xl border border-[#DCE6DD] bg-white">
              <ResilientImage
                src={GENERATED_IMAGES.heroKitchen}
                alt="Chefs and community volunteers packing fresh nutritious surplus meals into eco-friendly containers"
                className="w-full h-full object-cover"
                fallbackLabel="Fresh Meal Redistribution Kitchen"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Impact Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#DCE6DD] border border-[#DCE6DD] rounded-xl overflow-hidden">
          <div className="bg-white p-6">
            <p className="text-xs font-medium text-[#4B5E51]">Total Meals Rescued</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
              {(stats?.totalMealsRescued ?? 14980).toLocaleString()}
            </p>
            <p className="text-xs text-[#4B5E51] mt-1">Verified deliveries to local shelters</p>
          </div>
          <div className="bg-white p-6">
            <p className="text-xs font-medium text-[#4B5E51]">Verified NGO Partners</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
              {stats?.verifiedNgos ?? 18}
            </p>
            <p className="text-xs text-[#4B5E51] mt-1">Registered community kitchens &amp; shelters</p>
          </div>
          <div className="bg-white p-6">
            <p className="text-xs font-medium text-[#4B5E51]">Average Pickup Window</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#0F1F14] mt-1 font-mono tabular-nums">
              {stats?.avgPickupMinutes ?? 38} min
            </p>
            <p className="text-xs text-[#4B5E51] mt-1">From NGO claim to volunteer arrival</p>
          </div>
          <div className="bg-white p-6">
            <p className="text-xs font-medium text-[#4B5E51]">Active Surplus Listings</p>
            <p className="text-2xl sm:text-3xl font-bold text-[#15803D] mt-1 font-mono tabular-nums">
              {stats?.activeListings ?? availablePreview.length}
            </p>
            <p className="text-xs text-[#4B5E51] mt-1">Ready for immediate NGO pickup today</p>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="border-t border-[#E2E8E2] bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-[#DCE6DD]">
              <ResilientImage
                src={GENERATED_IMAGES.communityDelivery}
                alt="Food rescue volunteer handing fresh produce crates to a community kitchen coordinator"
                className="w-full h-full object-cover"
                fallbackLabel="Community Food Handoff"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <p className="text-sm font-semibold text-[#15803D]">About FoodShare</p>
            <h2
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1F14]"
              style={{ textWrap: 'balance' }}
            >
              Bridging daily hospitality surplus with neighborhood food security.
            </h2>
            <p className="text-base text-[#3B5242] leading-relaxed">
              Every evening, commercial kitchens, university hostels, bakeries, and event venues
              end service with wholesome, untouched meals and fresh produce. At the same time,
              local shelters and community pantries struggle to source reliable daily nutrition.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2 border-t border-[#E2E8E2]">
              <div>
                <h3 className="text-sm font-semibold text-[#0F1F14] flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                  <span>Verified NGO &amp; Safety Protocol</span>
                </h3>
                <p className="text-sm text-[#4B5E51] mt-1.5 leading-relaxed">
                  Every receiving organization passes admin credential verification, and every batch
                  tracks temperature storage, allergen notes, and shelf-life cutoffs.
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#0F1F14] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#15803D]" />
                  <span>PIN-Verified Chain of Custody</span>
                </h3>
                <p className="text-sm text-[#4B5E51] mt-1.5 leading-relaxed">
                  Donors receive a unique 4-digit handoff PIN for every claimed donation, giving
                  complete transparency from kitchen counter to shelter table.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="border-t border-[#E2E8E2] bg-[#FAFBF9] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-[#15803D]">How It Works</p>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#0F1F14]">
              Three coordinated steps from surplus to served.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-[#DCE6DD] rounded-xl p-7 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-mono font-semibold text-[#15803D]">01. Post Surplus</span>
                <h3 className="text-xl font-bold text-[#0F1F14]">
                  Donors list food quantity, dietary type, and pickup window
                </h3>
                <p className="text-sm text-[#4B5E51] leading-relaxed">
                  Restaurants, hotels, hostels, and individuals publish a surplus batch in under 60
                  seconds with storage guidelines and exact pickup hours.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[#E2E8E2]">
                <button
                  type="button"
                  onClick={() => onNavigate('donate')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#14532D]"
                >
                  <span>Open Donate Food Form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#DCE6DD] rounded-xl p-7 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-mono font-semibold text-[#15803D]">02. Claim &amp; Dispatch</span>
                <h3 className="text-xl font-bold text-[#0F1F14]">
                  Verified NGOs reserve batches and assign couriers
                </h3>
                <p className="text-sm text-[#4B5E51] leading-relaxed">
                  NGO coordinators filter live listings by urgency, servings, and dietary profile,
                  then dispatch a volunteer driver with an ETA.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[#E2E8E2]">
                <button
                  type="button"
                  onClick={() => onNavigate('listings')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#14532D]"
                >
                  <span>Browse Live Listings</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-3 bg-[#14532D] text-white rounded-xl p-7 flex flex-col justify-between">
              <div className="space-y-3">
                <span className="text-xs font-mono font-semibold text-[#86EFAC]">03. Live Tracking</span>
                <h3 className="text-xl font-bold">
                  Real-time pickup timeline &amp; PIN handoff
                </h3>
                <p className="text-sm text-[#D1E7D7] leading-relaxed">
                  Track every stage from listing to delivery and confirm handoff using the
                  donation&apos;s verification PIN.
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[#1F6A3B]">
                <button
                  type="button"
                  onClick={() => onNavigate('tracking')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-[#BBF7D0]"
                >
                  <span>Track Active Pickup</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Surplus Preview + Partner Proof */}
      <section className="border-t border-[#E2E8E2] bg-white py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#15803D]">Live Marketplace</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1F14] mt-1">
                Available surplus donations right now
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('listings')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#14532D] whitespace-nowrap shrink-0"
            >
              <span>View all {donations.length} listings</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {availablePreview.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {availablePreview.map((item) => (
                <article
                  key={item.id}
                  className="border border-[#DCE6DD] rounded-xl overflow-hidden bg-white flex flex-col"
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
                        <span>
                          {item.category} · {item.dietary}
                        </span>
                        <DonationStatusLabel status={item.status} />
                      </div>
                      <h3 className="text-lg font-bold text-[#0F1F14] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#4B5E51]">{item.donorOrganization}</p>
                    </div>

                    <div className="pt-4 border-t border-[#E2E8E2] space-y-2 text-xs text-[#3B5242]">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Utensils className="w-3.5 h-3.5 text-[#15803D]" />
                          <span className="font-mono tabular-nums font-semibold">
                            {item.quantityServings} servings ({item.weightKg} kg)
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#B45309]">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{formatRelativeExpiry(item.expiresAt)}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[#4B5E51] truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#15803D]" />
                        <span className="truncate">
                          {item.pickupAddress}, {item.city}
                        </span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onNavigate('listings')}
                        className="flex-1 py-2 px-3 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors"
                      >
                        Claim in NGO Portal
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspectTracking(item.id)}
                        className="py-2 px-3 text-xs font-semibold text-[#14532D] border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg transition-colors"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="border border-[#DCE6DD] rounded-xl p-8 text-center bg-[#FAFBF9]">
              <p className="text-sm text-[#4B5E51]">
                All current batches have been claimed! Post a new surplus food donation to support
                local NGOs.
              </p>
            </div>
          )}

          {/* Partner Proof Adjacent to Live Impact */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <blockquote className="p-6 rounded-xl border border-[#DCE6DD] bg-[#FAFBF9] space-y-3">
              <p className="text-sm text-[#0F1F14] leading-relaxed">
                “Before FoodShare, our catering kitchen discarded unsold grain trays twice a week.
                Now HopeKitchen picks them up within 40 minutes of service ending—saving over 620
                meals a month.”
              </p>
              <footer className="text-xs text-[#4B5E51]">
                Elena Vance · Culinary Director, GreenLeaf Bistro &amp; Catering
              </footer>
            </blockquote>
            <blockquote className="p-6 rounded-xl border border-[#DCE6DD] bg-[#FAFBF9] space-y-3">
              <p className="text-sm text-[#0F1F14] leading-relaxed">
                “Having live expiration countdowns and verified storage notes lets our intake team
                dispatch refrigerated vans directly to donors without phone tag or wasted trips.”
              </p>
              <footer className="text-xs text-[#4B5E51]">
                David Okafor · Operations Lead, HopeKitchen Community Relief
              </footer>
            </blockquote>
          </div>
        </div>
      </section>

      {/* Unified Role Portal Switchboard */}
      <section className="border-t border-[#E2E8E2] bg-[#F2F7F3] py-14">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-bold text-[#0F1F14]">
              Ready to coordinate your first food rescue?
            </h2>
            <p className="text-sm text-[#3B5242]">
              Sign in or register as a Food Donor or NGO Partner, or explore our unified Donor,
              NGO, Pickup Tracking, and Admin workspaces.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
            >
              Login or Register
            </button>
            <button
              type="button"
              onClick={() => onNavigate('donor')}
              className="px-4 py-2.5 text-sm font-semibold text-[#14532D] bg-white border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg transition-colors whitespace-nowrap"
            >
              Donor Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tracking')}
              className="px-4 py-2.5 text-sm font-semibold text-[#14532D] bg-white border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg transition-colors whitespace-nowrap"
            >
              Track Pickup
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="px-4 py-2.5 text-sm font-semibold text-[#14532D] bg-white border border-[#C6D8C8] hover:bg-[#F0FDF4] rounded-lg transition-colors whitespace-nowrap"
            >
              Admin Console
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
