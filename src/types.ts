export type UserRole = 'donor' | 'ngo' | 'admin';

export type DonorOrganizationType = 'Restaurant' | 'Hotel' | 'Hostel' | 'Bakery' | 'Individual';

export type UserStatus = 'Verified' | 'Pending' | 'Suspended';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationName: string;
  organizationType?: DonorOrganizationType;
  registrationId?: string;
  phone: string;
  address: string;
  city: string;
  status: UserStatus;
  createdAt: string;
}

export type FoodCategory =
  | 'Cooked Meals'
  | 'Fresh Produce'
  | 'Bakery & Bread'
  | 'Packaged & Dry Goods'
  | 'Dairy & Beverages';

export type DietaryType = 'Vegetarian' | 'Vegan' | 'Halal' | 'Mixed / Contains Dairy';

export type StorageRequirement = 'Hot (Above 60°C)' | 'Refrigerated (2–5°C)' | 'Ambient / Room Temp';

export type DonationStatus = 'Available' | 'Claimed' | 'In Transit' | 'Delivered' | 'Cancelled';

export interface TimelineEvent {
  step: number;
  title: string;
  description: string;
  timestamp: string | null;
  completed: boolean;
}

export interface DonationItem {
  id: string;
  trackingCode: string;
  donorId: string;
  donorName: string;
  donorOrganization: string;
  donorType: DonorOrganizationType;
  donorPhone: string;
  title: string;
  description: string;
  category: FoodCategory;
  dietary: DietaryType;
  quantityServings: number;
  weightKg: number;
  storage: StorageRequirement;
  preparedAt: string;
  expiresAt: string;
  pickupWindow: string;
  pickupAddress: string;
  city: string;
  imageUrl: string;
  status: DonationStatus;
  handoffPin: string;
  claimedByNgoId?: string;
  claimedByNgoName?: string;
  claimedAt?: string;
  volunteerName?: string;
  volunteerPhone?: string;
  vehicleInfo?: string;
  estimatedArrival?: string;
  dispatchedAt?: string;
  deliveredAt?: string;
  createdAt: string;
  timeline: TimelineEvent[];
}

export interface PlatformStats {
  totalMealsRescued: number;
  activeListings: number;
  verifiedNgos: number;
  verifiedDonors: number;
  pendingApprovals: number;
  activePickups: number;
  avgPickupMinutes: number;
  monthlyImpact: {
    month: string;
    mealsDonated: number;
    mealsRescued: number;
  }[];
}

export type AppView =
  | 'home'
  | 'auth'
  | 'donor'
  | 'donate'
  | 'listings'
  | 'tracking'
  | 'admin';
