import { useState, type FormEvent } from 'react';
import { CheckCircle2, Clock, MapPin, ShieldCheck, Utensils } from 'lucide-react';
import { getCategoryImage } from '../constants/assets';
import { api } from '../services/api';
import type {
  AppView,
  DietaryType,
  DonationItem,
  FoodCategory,
  StorageRequirement,
  UserAccount,
} from '../types';
import { DashboardShell, type SidebarNavItem } from '../components/DashboardShell';
import { ResilientImage } from '../components/ResilientImage';

interface DonateFoodPageProps {
  user: UserAccount | null;
  onAuthenticated: (user: UserAccount) => void;
  onDonationCreated: (donation: DonationItem) => Promise<void>;
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
}

export function DonateFoodPage({
  user,
  onAuthenticated,
  onDonationCreated,
  onNavigate,
  onLogout,
}: DonateFoodPageProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<FoodCategory>('Cooked Meals');
  const [dietary, setDietary] = useState<DietaryType>('Vegetarian');
  const [quantityServings, setQuantityServings] = useState('45');
  const [weightKg, setWeightKg] = useState('18');
  const [storage, setStorage] = useState<StorageRequirement>('Hot (Above 60°C)');
  const [expiryHours, setExpiryHours] = useState('6');
  const [pickupWindow, setPickupWindow] = useState('Today, 4:00 PM – 7:30 PM');
  const [pickupAddress, setPickupAddress] = useState(user?.address || '420 Market Street, Suite B');
  const [city, setCity] = useState(user?.city || 'San Francisco');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdDonation, setCreatedDonation] = useState<DonationItem | null>(null);

  const previewImage = getCategoryImage(category);

  const handleUseDemoDonor = async () => {
    setError(null);
    try {
      const { user: demoDonor } = await api.login('donor@greenleaf.org', 'password123');
      onAuthenticated(demoDonor);
      setPickupAddress(demoDonor.address);
      setCity(demoDonor.city);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to switch to demo donor.');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Please sign in as a Donor or click "Use Demo Donor Account" above to publish.');
      return;
    }

    const servingsNum = Number(quantityServings);
    if (!Number.isFinite(servingsNum) || servingsNum <= 0) {
      setError('Please enter a valid number of servings.');
      return;
    }

    setSubmitting(true);
    try {
      const expiresAt = new Date(
        Date.now() + Number(expiryHours || 6) * 3600 * 1000
      ).toISOString();

      const { donation } = await api.createDonation({
        donorId: user.id,
        donorName: user.name,
        donorOrganization: user.organizationName,
        donorType: user.organizationType ?? 'Restaurant',
        donorPhone: user.phone,
        title,
        description,
        category,
        dietary,
        quantityServings: servingsNum,
        weightKg: Number(weightKg) || Math.round(servingsNum * 0.4),
        storage,
        expiresAt,
        pickupWindow,
        pickupAddress,
        city,
        imageUrl: previewImage,
      });

      await onDonationCreated(donation);
      setCreatedDonation(donation);
      setTitle('');
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to post food donation.');
    } finally {
      setSubmitting(false);
    }
  };

  const content = (
    <div className="space-y-6">
      {!user ? (
        <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[#14532D]">
              Sign in required to publish live donations
            </p>
            <p className="text-xs text-[#3B5242] mt-0.5">
              Sign in with your partner account or load the GreenLeaf Bistro demo donor immediately.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleUseDemoDonor}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
            >
              Use Demo Donor Account
            </button>
            <button
              type="button"
              onClick={() => onNavigate('auth')}
              className="px-3.5 py-2 text-xs font-semibold text-[#14532D] bg-white border border-[#C6D8C8] hover:bg-[#FAFBF9] rounded-lg transition-colors whitespace-nowrap"
            >
              Sign In
            </button>
          </div>
        </div>
      ) : null}

      {createdDonation ? (
        <div className="p-6 rounded-xl bg-[#F0FDF4] border border-[#86EFAC] space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#14532D]">
                Surplus Food Published ({createdDonation.trackingCode})
              </h2>
              <p className="text-sm text-[#1E462C]">
                <strong>{createdDonation.title}</strong> ({createdDonation.quantityServings}{' '}
                servings) is now live in NGO Food Listings. Share Handoff PIN{' '}
                <span className="font-mono font-bold">{createdDonation.handoffPin}</span> with the
                arriving volunteer.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('listings')}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors"
            >
              View in NGO Listings
            </button>
            <button
              type="button"
              onClick={() => onNavigate('donor')}
              className="px-4 py-2 text-xs font-semibold text-[#14532D] bg-white border border-[#C6D8C8] hover:bg-[#FAFBF9] rounded-lg transition-colors"
            >
              Return to Donor Dashboard
            </button>
            <button
              type="button"
              onClick={() => setCreatedDonation(null)}
              className="px-4 py-2 text-xs font-medium text-[#3B5242] hover:text-[#0F1F14]"
            >
              Post Another Batch
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
        >
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-white border border-[#DCE6DD] rounded-xl p-6 sm:p-8 space-y-6"
        >
          <div>
            <h2 className="text-lg font-bold text-[#0F1F14]">Surplus Food Batch Details</h2>
            <p className="text-xs text-[#4B5E51] mt-0.5">
              Provide accurate portions, storage condition, and pickup hours for NGO dispatch.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="food-title" className="block text-sm font-medium text-[#0F1F14]">
              Food Name / Batch Title
            </label>
            <input
              id="food-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Vegetarian Rice Bowls & Roasted Vegetables"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="food-desc" className="block text-sm font-medium text-[#0F1F14]">
              Description &amp; Packaging Notes
            </label>
            <textarea
              id="food-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe ingredients, container type, and allergen info..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="food-category" className="block text-sm font-medium text-[#0F1F14]">
                Food Category
              </label>
              <select
                id="food-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as FoodCategory)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                <option value="Cooked Meals">Cooked Meals</option>
                <option value="Fresh Produce">Fresh Produce</option>
                <option value="Bakery & Bread">Bakery &amp; Bread</option>
                <option value="Packaged & Dry Goods">Packaged &amp; Dry Goods</option>
                <option value="Dairy & Beverages">Dairy &amp; Beverages</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="food-dietary" className="block text-sm font-medium text-[#0F1F14]">
                Dietary Classification
              </label>
              <select
                id="food-dietary"
                value={dietary}
                onChange={(e) => setDietary(e.target.value as DietaryType)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Vegan">Vegan</option>
                <option value="Halal">Halal</option>
                <option value="Mixed / Contains Dairy">Mixed / Contains Dairy</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="food-servings" className="block text-sm font-medium text-[#0F1F14]">
                Estimated Servings
              </label>
              <input
                id="food-servings"
                type="number"
                min={1}
                required
                value={quantityServings}
                onChange={(e) => setQuantityServings(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="food-weight" className="block text-sm font-medium text-[#0F1F14]">
                Approx. Weight (kg)
              </label>
              <input
                id="food-weight"
                type="number"
                min={1}
                required
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="food-expiry" className="block text-sm font-medium text-[#0F1F14]">
                Best Before (Hours)
              </label>
              <select
                id="food-expiry"
                value={expiryHours}
                onChange={(e) => setExpiryHours(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                <option value="3">3 hours (Urgent)</option>
                <option value="6">6 hours</option>
                <option value="12">12 hours</option>
                <option value="24">24 hours</option>
                <option value="48">48 hours</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="food-storage" className="block text-sm font-medium text-[#0F1F14]">
                Storage Condition
              </label>
              <select
                id="food-storage"
                value={storage}
                onChange={(e) => setStorage(e.target.value as StorageRequirement)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              >
                <option value="Hot (Above 60°C)">Hot (Above 60°C)</option>
                <option value="Refrigerated (2–5°C)">Refrigerated (2–5°C)</option>
                <option value="Ambient / Room Temp">Ambient / Room Temp</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="food-window" className="block text-sm font-medium text-[#0F1F14]">
                Pickup Time Window
              </label>
              <input
                id="food-window"
                type="text"
                required
                value={pickupWindow}
                onChange={(e) => setPickupWindow(e.target.value)}
                placeholder="Today, 4:00 PM – 7:30 PM"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label htmlFor="food-address" className="block text-sm font-medium text-[#0F1F14]">
                Pickup Address
              </label>
              <input
                id="food-address"
                type="text"
                required
                value={pickupAddress}
                onChange={(e) => setPickupAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="food-city" className="block text-sm font-medium text-[#0F1F14]">
                City
              </label>
              <input
                id="food-city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-[#E2E8E2]">
            <button
              type="button"
              onClick={() => onNavigate(user ? 'donor' : 'home')}
              className="px-4 py-2.5 text-sm font-semibold text-[#3B5242] hover:text-[#0F1F14]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
            >
              {submitting ? 'Publishing Donation...' : 'Publish Food Donation'}
            </button>
          </div>
        </form>

        {/* Right Live Preview Card */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#DCE6DD] rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E2E8E2] bg-[#FAFBF9]">
              <p className="text-xs font-semibold text-[#15803D]">Live NGO Listing Preview</p>
            </div>
            <div className="aspect-[4/3] overflow-hidden bg-[#EEF5EF]">
              <ResilientImage
                src={previewImage}
                alt={title || category}
                className="w-full h-full object-cover"
                fallbackLabel={category}
              />
            </div>
            <div className="p-5 space-y-3">
              <p className="text-xs text-[#4B5E51]">
                {category} · {dietary} · {storage}
              </p>
              <h3 className="text-lg font-bold text-[#0F1F14]">
                {title.trim() || 'Your Surplus Food Batch Title'}
              </h3>
              <p className="text-sm text-[#4B5E51]">
                {description.trim() ||
                  'Your packaging, ingredient, and hygiene notes will display here for NGO intake teams.'}
              </p>

              <div className="pt-3 border-t border-[#E2E8E2] space-y-2 text-xs text-[#3B5242]">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums font-semibold">
                    <Utensils className="w-3.5 h-3.5 text-[#15803D]" />
                    <span>
                      {quantityServings || 0} servings ({weightKg || 0} kg)
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#B45309]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{expiryHours}h window</span>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[#4B5E51]">
                  <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                  <span className="truncate">
                    {pickupAddress}, {city} · {pickupWindow}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-white border border-[#DCE6DD] space-y-2">
            <p className="text-sm font-semibold text-[#0F1F14] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              <span>Food Safety Checklist</span>
            </p>
            <ul className="text-xs text-[#4B5E51] space-y-1.5 leading-relaxed">
              <li>1. Ensure food is untouched and sealed in clean food-grade containers.</li>
              <li>2. Match storage selection (Hot &gt;60°C or Chilled 2–5°C) to holding state.</li>
              <li>3. Verify the NGO courier&apos;s 4-digit Handoff PIN upon kitchen arrival.</li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );

  if (user) {
    const navItems: SidebarNavItem[] = [
      {
        id: 'overview',
        label: user.role === 'admin' ? 'Admin Overview' : 'Donor Overview',
        icon: 'dashboard',
        onClick: () => onNavigate(user.role === 'admin' ? 'admin' : 'donor'),
      },
      {
        id: 'donate',
        label: 'Donate Surplus Food',
        icon: 'donate',
        active: true,
        onClick: () => onNavigate('donate'),
      },
      {
        id: 'listings',
        label: 'NGO Food Listings',
        icon: 'listings',
        onClick: () => onNavigate('listings'),
      },
      {
        id: 'tracking',
        label: 'Track Pickups',
        icon: 'tracking',
        onClick: () => onNavigate('tracking'),
      },
    ];

    return (
      <DashboardShell
        user={user}
        breadcrumb="FoodShare / Donate Food / New Listing"
        title="Donate Surplus Food"
        subtitle="Publish fresh surplus batches for verified local NGO pickup."
        primaryAction={{
          label: 'View My Donations',
          onClick: () => onNavigate('donor'),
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
        <p className="text-xs font-semibold text-[#15803D]">Donor Portal</p>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F1F14] mt-1">
          Donate Surplus Food
        </h1>
        <p className="text-sm text-[#4B5E51] mt-1">
          List unserved meals, bakery goods, or fresh produce for immediate NGO pickup.
        </p>
      </div>
      {content}
    </div>
  );
}
