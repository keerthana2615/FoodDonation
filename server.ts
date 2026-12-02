import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import type {
  DonationItem,
  DonationStatus,
  PlatformStats,
  UserAccount,
  UserRole,
  UserStatus,
} from './src/types.ts';

interface StoredUser extends UserAccount {
  password: string;
}

interface DatabaseSchema {
  users: StoredUser[];
  donations: DonationItem[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'foodshare-db.json');

function hoursFromNow(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function buildInitialData(): DatabaseSchema {
  const users: StoredUser[] = [
    {
      id: 'usr-donor-1',
      name: 'Elena Vance',
      email: 'donor@greenleaf.org',
      password: 'password123',
      role: 'donor',
      organizationName: 'GreenLeaf Bistro & Catering',
      organizationType: 'Restaurant',
      phone: '+1 (415) 555-0142',
      address: '420 Market Street, Suite B',
      city: 'San Francisco',
      status: 'Verified',
      createdAt: hoursAgo(720),
    },
    {
      id: 'usr-donor-2',
      name: 'Marcus Chen',
      email: 'kitchen@oakridgehostel.org',
      password: 'password123',
      role: 'donor',
      organizationName: 'Oakridge Student Hostel',
      organizationType: 'Hostel',
      phone: '+1 (415) 555-0189',
      address: '880 Valencia Street',
      city: 'San Francisco',
      status: 'Verified',
      createdAt: hoursAgo(540),
    },
    {
      id: 'usr-donor-3',
      name: 'Claire Moreau',
      email: 'bakery@hearthstone.org',
      password: 'password123',
      role: 'donor',
      organizationName: 'Hearthstone Artisan Bakery',
      organizationType: 'Bakery',
      phone: '+1 (415) 555-0166',
      address: '1524 Haight Street',
      city: 'San Francisco',
      status: 'Verified',
      createdAt: hoursAgo(320),
    },
    {
      id: 'usr-ngo-1',
      name: 'David Okafor',
      email: 'ngo@hopekitchen.org',
      password: 'password123',
      role: 'ngo',
      organizationName: 'HopeKitchen Community Relief',
      registrationId: 'NGO-94102-CA',
      phone: '+1 (415) 555-0194',
      address: '1155 Howard Street',
      city: 'San Francisco',
      status: 'Verified',
      createdAt: hoursAgo(900),
    },
    {
      id: 'usr-ngo-2',
      name: 'Priya Nair',
      email: 'intake@harborshelter.org',
      password: 'password123',
      role: 'ngo',
      organizationName: 'Harbor Family Shelter Network',
      registrationId: 'NGO-88241-CA',
      phone: '+1 (415) 555-0128',
      address: '309 Mission Bay Blvd',
      city: 'San Francisco',
      status: 'Verified',
      createdAt: hoursAgo(620),
    },
    {
      id: 'usr-ngo-3',
      name: 'Samuel Rivera',
      email: 'ops@eastbaypantry.org',
      password: 'password123',
      role: 'ngo',
      organizationName: 'East Bay Youth Pantry',
      registrationId: 'NGO-77410-CA',
      phone: '+1 (510) 555-0177',
      address: '612 Telegraph Ave',
      city: 'Oakland',
      status: 'Pending',
      createdAt: hoursAgo(18),
    },
    {
      id: 'usr-admin-1',
      name: 'Sophia Patel',
      email: 'admin@foodshare.org',
      password: 'password123',
      role: 'admin',
      organizationName: 'FoodShare Operations Hub',
      phone: '+1 (415) 555-0100',
      address: '100 Civic Center Plaza',
      city: 'San Francisco',
      status: 'Verified',
      createdAt: hoursAgo(1440),
    },
  ];

  const donations: DonationItem[] = [
    {
      id: 'don-2041',
      trackingCode: 'FS-2041',
      donorId: 'usr-donor-1',
      donorName: 'Elena Vance',
      donorOrganization: 'GreenLeaf Bistro & Catering',
      donorType: 'Restaurant',
      donorPhone: '+1 (415) 555-0142',
      title: 'Herb-Roasted Grain Bowls & Warm Flatbreads',
      description:
        'Unserved catering trays prepared for a corporate luncheon. Packed cleanly in food-grade stainless and kraft containers with sealed lids.',
      category: 'Cooked Meals',
      dietary: 'Vegetarian',
      quantityServings: 55,
      weightKg: 24,
      storage: 'Hot (Above 60°C)',
      preparedAt: hoursAgo(1.5),
      expiresAt: hoursFromNow(4.5),
      pickupWindow: 'Today, 2:00 PM – 5:30 PM',
      pickupAddress: '420 Market Street, Suite B',
      city: 'San Francisco',
      imageUrl: '/src/assets/images/food_cooked_meals_1796214879695.jpg',
      status: 'In Transit',
      handoffPin: '4829',
      claimedByNgoId: 'usr-ngo-1',
      claimedByNgoName: 'HopeKitchen Community Relief',
      claimedAt: hoursAgo(0.8),
      volunteerName: 'Mateo Alvarez',
      volunteerPhone: '+1 (415) 555-0211',
      vehicleInfo: 'Refrigerated Van · Plate 7KFS902',
      estimatedArrival: '15 mins',
      dispatchedAt: hoursAgo(0.3),
      createdAt: hoursAgo(1.4),
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: 'GreenLeaf Bistro listed 55 vegetarian servings with hot-hold safety check.',
          timestamp: hoursAgo(1.4),
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'HopeKitchen Community Relief reserved full batch for evening distribution.',
          timestamp: hoursAgo(0.8),
          completed: true,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Mateo Alvarez is en route in Refrigerated Van (Plate 7KFS902).',
          timestamp: hoursAgo(0.3),
          completed: true,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Awaiting handoff verification PIN 4829 at donor kitchen.',
          timestamp: null,
          completed: false,
        },
      ],
    },
    {
      id: 'don-2042',
      trackingCode: 'FS-2042',
      donorId: 'usr-donor-3',
      donorName: 'Claire Moreau',
      donorOrganization: 'Hearthstone Artisan Bakery',
      donorType: 'Bakery',
      donorPhone: '+1 (415) 555-0166',
      title: 'Artisan Sourdough Loaves & Multigrain Rolls',
      description:
        'Same-day baked sourdough boules, seeded rolls, and plain croissants boxed in breathable kraft crates.',
      category: 'Bakery & Bread',
      dietary: 'Vegetarian',
      quantityServings: 80,
      weightKg: 32,
      storage: 'Ambient / Room Temp',
      preparedAt: hoursAgo(4),
      expiresAt: hoursFromNow(18),
      pickupWindow: 'Today, 4:00 PM – 8:00 PM',
      pickupAddress: '1524 Haight Street',
      city: 'San Francisco',
      imageUrl: '/src/assets/images/food_bakery_bread_1796214880035.jpg',
      status: 'Available',
      handoffPin: '7315',
      createdAt: hoursAgo(1.0),
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: 'Hearthstone Artisan Bakery listed 80 servings ready for ambient pickup.',
          timestamp: hoursAgo(1.0),
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'Open for NGO claim and pickup scheduling.',
          timestamp: null,
          completed: false,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Pending NGO volunteer assignment.',
          timestamp: null,
          completed: false,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Pending handoff and delivery confirmation.',
          timestamp: null,
          completed: false,
        },
      ],
    },
    {
      id: 'don-2043',
      trackingCode: 'FS-2043',
      donorId: 'usr-donor-2',
      donorName: 'Marcus Chen',
      donorOrganization: 'Oakridge Student Hostel',
      donorType: 'Hostel',
      donorPhone: '+1 (415) 555-0189',
      title: 'Fresh Organic Leafy Greens, Tomatoes & Apples',
      description:
        'Surplus weekly produce delivery from our campus dining pantry. Washed, sorted in clean wooden crates, never opened.',
      category: 'Fresh Produce',
      dietary: 'Vegan',
      quantityServings: 120,
      weightKg: 48,
      storage: 'Refrigerated (2–5°C)',
      preparedAt: hoursAgo(3),
      expiresAt: hoursFromNow(36),
      pickupWindow: 'Today, 3:00 PM – 7:00 PM',
      pickupAddress: '880 Valencia Street',
      city: 'San Francisco',
      imageUrl: '/src/assets/images/food_fresh_produce_1796214881258.jpg',
      status: 'Available',
      handoffPin: '9104',
      createdAt: hoursAgo(0.6),
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: 'Oakridge Student Hostel listed 48 kg of fresh vegan produce crates.',
          timestamp: hoursAgo(0.6),
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'Open for NGO claim and pickup scheduling.',
          timestamp: null,
          completed: false,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Pending NGO volunteer assignment.',
          timestamp: null,
          completed: false,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Pending handoff and delivery confirmation.',
          timestamp: null,
          completed: false,
        },
      ],
    },
    {
      id: 'don-2044',
      trackingCode: 'FS-2044',
      donorId: 'usr-donor-1',
      donorName: 'Elena Vance',
      donorOrganization: 'GreenLeaf Bistro & Catering',
      donorType: 'Restaurant',
      donorPhone: '+1 (415) 555-0142',
      title: 'Spiced Lentil Stew & Steamed Jasmine Rice',
      description:
        'Freshly cooked dinner service surplus stored in insulated cambro carriers, ready for immediate evening shelter meal service.',
      category: 'Cooked Meals',
      dietary: 'Vegan',
      quantityServings: 40,
      weightKg: 18,
      storage: 'Hot (Above 60°C)',
      preparedAt: hoursAgo(2),
      expiresAt: hoursFromNow(3),
      pickupWindow: 'Today, 3:30 PM – 5:00 PM',
      pickupAddress: '420 Market Street, Suite B',
      city: 'San Francisco',
      imageUrl: '/src/assets/images/food_cooked_meals_1796214879695.jpg',
      status: 'Claimed',
      handoffPin: '6250',
      claimedByNgoId: 'usr-ngo-2',
      claimedByNgoName: 'Harbor Family Shelter Network',
      claimedAt: hoursAgo(0.4),
      volunteerName: 'Hannah Brooks',
      volunteerPhone: '+1 (415) 555-0299',
      vehicleInfo: 'Cargo Hybrid · Plate 5TRN118',
      estimatedArrival: '25 mins',
      createdAt: hoursAgo(1.8),
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: 'GreenLeaf Bistro listed 40 servings of hot vegan lentil stew.',
          timestamp: hoursAgo(1.8),
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'Harbor Family Shelter Network claimed this donation for evening family service.',
          timestamp: hoursAgo(0.4),
          completed: true,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Hannah Brooks assigned — preparing for departure.',
          timestamp: null,
          completed: false,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Pending handoff verification.',
          timestamp: null,
          completed: false,
        },
      ],
    },
    {
      id: 'don-2039',
      trackingCode: 'FS-2039',
      donorId: 'usr-donor-2',
      donorName: 'Marcus Chen',
      donorOrganization: 'Oakridge Student Hostel',
      donorType: 'Hostel',
      donorPhone: '+1 (415) 555-0189',
      title: 'Sealed Dry Pantry Staples & Breakfast Oats',
      description:
        'Unopened bulk cases of rolled oats, whole wheat pasta, and canned chickpeas from end-of-term hostel kitchen inventory.',
      category: 'Packaged & Dry Goods',
      dietary: 'Vegan',
      quantityServings: 160,
      weightKg: 60,
      storage: 'Ambient / Room Temp',
      preparedAt: hoursAgo(28),
      expiresAt: hoursFromNow(720),
      pickupWindow: 'Yesterday, 1:00 PM – 4:00 PM',
      pickupAddress: '880 Valencia Street',
      city: 'San Francisco',
      imageUrl: '/src/assets/images/about_community_delivery_1796214879106.jpg',
      status: 'Delivered',
      handoffPin: '3391',
      claimedByNgoId: 'usr-ngo-1',
      claimedByNgoName: 'HopeKitchen Community Relief',
      claimedAt: hoursAgo(26),
      volunteerName: 'Mateo Alvarez',
      volunteerPhone: '+1 (415) 555-0211',
      vehicleInfo: 'Refrigerated Van · Plate 7KFS902',
      dispatchedAt: hoursAgo(25),
      deliveredAt: hoursAgo(24),
      createdAt: hoursAgo(27),
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: 'Oakridge Student Hostel posted 60 kg of sealed dry staples.',
          timestamp: hoursAgo(27),
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'HopeKitchen Community Relief claimed full dry-goods batch.',
          timestamp: hoursAgo(26),
          completed: true,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Mateo Alvarez departed from HopeKitchen hub.',
          timestamp: hoursAgo(25),
          completed: true,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Verified PIN 3391 · Delivered safely to HopeKitchen pantry.',
          timestamp: hoursAgo(24),
          completed: true,
        },
      ],
    },
    {
      id: 'don-2045',
      trackingCode: 'FS-2045',
      donorId: 'usr-donor-1',
      donorName: 'Elena Vance',
      donorOrganization: 'GreenLeaf Bistro & Catering',
      donorType: 'Restaurant',
      donorPhone: '+1 (415) 555-0142',
      title: 'Hotel Banquet Mediterranean Salad & Hummus Trays',
      description:
        'Chilled catering platters with sealed dressings, pita triangles, and roasted vegetables. Kept continuously at 4°C.',
      category: 'Cooked Meals',
      dietary: 'Halal',
      quantityServings: 65,
      weightKg: 26,
      storage: 'Refrigerated (2–5°C)',
      preparedAt: hoursAgo(1),
      expiresAt: hoursFromNow(8),
      pickupWindow: 'Today, 4:30 PM – 8:30 PM',
      pickupAddress: '420 Market Street, Suite B',
      city: 'San Francisco',
      imageUrl: '/src/assets/images/hero_foodshare_kitchen_1796214878500.jpg',
      status: 'Available',
      handoffPin: '5180',
      createdAt: hoursAgo(0.4),
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: 'GreenLeaf Bistro listed 65 chilled Halal catering servings.',
          timestamp: hoursAgo(0.4),
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'Open for NGO claim and pickup scheduling.',
          timestamp: null,
          completed: false,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Pending NGO volunteer assignment.',
          timestamp: null,
          completed: false,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Pending handoff and delivery confirmation.',
          timestamp: null,
          completed: false,
        },
      ],
    },
  ];

  return { users, donations };
}

function loadDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = buildInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw) as DatabaseSchema;
  } catch {
    const initial = buildInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
}

function saveDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}

function sanitizeUser(user: StoredUser): UserAccount {
  const { password: _password, ...safeUser } = user;
  return safeUser;
}

function computeStats(db: DatabaseSchema): PlatformStats {
  const deliveredMeals = db.donations
    .filter((d) => d.status === 'Delivered')
    .reduce((acc, d) => acc + d.quantityServings, 0);

  return {
    totalMealsRescued: 14820 + deliveredMeals,
    activeListings: db.donations.filter((d) => d.status === 'Available').length,
    verifiedNgos: db.users.filter((u) => u.role === 'ngo' && u.status === 'Verified').length,
    verifiedDonors: db.users.filter((u) => u.role === 'donor' && u.status === 'Verified').length,
    pendingApprovals: db.users.filter((u) => u.status === 'Pending').length,
    activePickups: db.donations.filter((d) => d.status === 'Claimed' || d.status === 'In Transit').length,
    avgPickupMinutes: 38,
    monthlyImpact: [
      { month: 'Jul', mealsDonated: 2140, mealsRescued: 1980 },
      { month: 'Aug', mealsDonated: 2480, mealsRescued: 2350 },
      { month: 'Sep', mealsDonated: 2690, mealsRescued: 2540 },
      { month: 'Oct', mealsDonated: 3010, mealsRescued: 2890 },
      { month: 'Nov', mealsDonated: 3340, mealsRescued: 3190 },
      { month: 'Dec', mealsDonated: 2050 + deliveredMeals, mealsRescued: 1870 + deliveredMeals },
    ],
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body as { email?: string; password?: string };
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const db = loadDatabase();
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (user.status === 'Suspended') {
      res.status(403).json({ error: 'This account has been suspended by an administrator.' });
      return;
    }
    res.json({ user: sanitizeUser(user) });
  });

  // Auth: Register
  app.post('/api/auth/register', (req, res) => {
    const {
      name,
      email,
      password,
      role,
      organizationName,
      organizationType,
      registrationId,
      phone,
      address,
      city,
    } = req.body as Partial<StoredUser>;

    if (!name || !email || !password || !role || !organizationName || !phone || !address || !city) {
      res.status(400).json({ error: 'Please complete all required registration fields.' });
      return;
    }

    const db = loadDatabase();
    const exists = db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      res.status(409).json({ error: 'An account with this email address already exists.' });
      return;
    }

    const safeRole: UserRole = role === 'ngo' || role === 'admin' ? role : 'donor';
    const newUser: StoredUser = {
      id: `usr-${Date.now()}`,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: safeRole,
      organizationName: organizationName.trim(),
      organizationType: safeRole === 'donor' ? organizationType ?? 'Restaurant' : undefined,
      registrationId: safeRole === 'ngo' ? registrationId?.trim() || `NGO-${Math.floor(10000 + Math.random() * 89999)}` : undefined,
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      status: safeRole === 'ngo' ? 'Verified' : 'Verified',
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    saveDatabase(db);
    res.status(201).json({ user: sanitizeUser(newUser) });
  });

  // Get platform stats
  app.get('/api/stats', (_req, res) => {
    const db = loadDatabase();
    res.json(computeStats(db));
  });

  // List donations
  app.get('/api/donations', (_req, res) => {
    const db = loadDatabase();
    const sorted = [...db.donations].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    res.json({ donations: sorted });
  });

  // Create donation
  app.post('/api/donations', (req, res) => {
    const body = req.body as Partial<DonationItem>;
    if (
      !body.title ||
      !body.category ||
      !body.quantityServings ||
      !body.pickupAddress ||
      !body.pickupWindow ||
      !body.donorId
    ) {
      res.status(400).json({ error: 'Missing required food donation fields.' });
      return;
    }

    const db = loadDatabase();
    const donor = db.users.find((u) => u.id === body.donorId);
    const trackingNumber = 2046 + db.donations.length;
    const nowIso = new Date().toISOString();
    const pin = String(Math.floor(1000 + Math.random() * 9000));

    const newDonation: DonationItem = {
      id: `don-${Date.now()}`,
      trackingCode: `FS-${trackingNumber}`,
      donorId: body.donorId,
      donorName: donor?.name ?? body.donorName ?? 'Donor Partner',
      donorOrganization: donor?.organizationName ?? body.donorOrganization ?? 'Community Donor',
      donorType: donor?.organizationType ?? body.donorType ?? 'Restaurant',
      donorPhone: donor?.phone ?? body.donorPhone ?? '+1 (415) 555-0140',
      title: body.title.trim(),
      description:
        body.description?.trim() ||
        'Fresh surplus food prepared and sealed cleanly for immediate redistribution.',
      category: body.category,
      dietary: body.dietary ?? 'Vegetarian',
      quantityServings: Number(body.quantityServings),
      weightKg: Number(body.weightKg ?? Math.max(2, Math.round(Number(body.quantityServings) * 0.42))),
      storage: body.storage ?? 'Ambient / Room Temp',
      preparedAt: body.preparedAt ?? nowIso,
      expiresAt: body.expiresAt ?? hoursFromNow(6),
      pickupWindow: body.pickupWindow.trim(),
      pickupAddress: body.pickupAddress.trim(),
      city: body.city?.trim() || donor?.city || 'San Francisco',
      imageUrl: body.imageUrl || '/src/assets/images/food_cooked_meals_1796214879695.jpg',
      status: 'Available',
      handoffPin: pin,
      createdAt: nowIso,
      timeline: [
        {
          step: 1,
          title: 'Surplus Food Posted',
          description: `${donor?.organizationName ?? body.donorOrganization ?? 'Donor'} listed ${body.quantityServings} servings.`,
          timestamp: nowIso,
          completed: true,
        },
        {
          step: 2,
          title: 'Claimed by Verified NGO',
          description: 'Open for NGO claim and pickup scheduling.',
          timestamp: null,
          completed: false,
        },
        {
          step: 3,
          title: 'Volunteer Dispatched',
          description: 'Pending NGO volunteer assignment.',
          timestamp: null,
          completed: false,
        },
        {
          step: 4,
          title: 'Picked Up & Delivered',
          description: 'Pending handoff and delivery confirmation.',
          timestamp: null,
          completed: false,
        },
      ],
    };

    db.donations.unshift(newDonation);
    saveDatabase(db);
    res.status(201).json({ donation: newDonation });
  });

  // Claim donation (NGO)
  app.post('/api/donations/:id/claim', (req, res) => {
    const { id } = req.params;
    const { ngoId, ngoName, volunteerName, volunteerPhone, vehicleInfo, estimatedArrival } = req.body as {
      ngoId: string;
      ngoName: string;
      volunteerName: string;
      volunteerPhone?: string;
      vehicleInfo?: string;
      estimatedArrival?: string;
    };

    const db = loadDatabase();
    const index = db.donations.findIndex((d) => d.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Donation listing not found.' });
      return;
    }

    const donation = db.donations[index];
    if (donation.status !== 'Available') {
      res.status(409).json({ error: 'This donation has already been claimed or closed.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const updated: DonationItem = {
      ...donation,
      status: 'Claimed',
      claimedByNgoId: ngoId,
      claimedByNgoName: ngoName,
      claimedAt: nowIso,
      volunteerName: volunteerName?.trim() || 'Assigned NGO Courier',
      volunteerPhone: volunteerPhone?.trim() || '+1 (415) 555-0245',
      vehicleInfo: vehicleInfo?.trim() || 'Insulated Relief Van',
      estimatedArrival: estimatedArrival?.trim() || '30 mins',
      timeline: donation.timeline.map((t) => {
        if (t.step === 2) {
          return {
            ...t,
            description: `${ngoName} claimed this batch for community redistribution.`,
            timestamp: nowIso,
            completed: true,
          };
        }
        if (t.step === 3) {
          return {
            ...t,
            description: `${volunteerName?.trim() || 'Courier'} assigned — preparing dispatch.`,
          };
        }
        return t;
      }),
    };

    db.donations[index] = updated;
    saveDatabase(db);
    res.json({ donation: updated });
  });

  // Update donation status (Dispatch / Delivered / Cancelled)
  app.patch('/api/donations/:id/status', (req, res) => {
    const { id } = req.params;
    const { status, pin } = req.body as { status: DonationStatus; pin?: string };

    const db = loadDatabase();
    const index = db.donations.findIndex((d) => d.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'Donation not found.' });
      return;
    }

    const donation = db.donations[index];
    if (status === 'Delivered' && pin && pin.trim() !== donation.handoffPin) {
      res.status(400).json({ error: 'Handoff verification PIN does not match.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const next: DonationItem = {
      ...donation,
      status,
      dispatchedAt: status === 'In Transit' ? nowIso : donation.dispatchedAt,
      deliveredAt: status === 'Delivered' ? nowIso : donation.deliveredAt,
      timeline: donation.timeline.map((t) => {
        if (status === 'In Transit' && t.step === 3) {
          return {
            ...t,
            description: `${donation.volunteerName ?? 'Volunteer'} departed and is en route (${donation.vehicleInfo ?? 'Courier vehicle'}).`,
            timestamp: nowIso,
            completed: true,
          };
        }
        if (status === 'Delivered' && (t.step === 3 || t.step === 4)) {
          return {
            ...t,
            description:
              t.step === 4
                ? `Verified PIN ${donation.handoffPin} · Picked up and delivered safely to ${donation.claimedByNgoName ?? 'NGO center'}.`
                : t.description,
            timestamp: t.timestamp ?? nowIso,
            completed: true,
          };
        }
        return t;
      }),
    };

    db.donations[index] = next;
    saveDatabase(db);
    res.json({ donation: next });
  });

  // Admin: Delete / Cancel donation
  app.delete('/api/donations/:id', (req, res) => {
    const { id } = req.params;
    const db = loadDatabase();
    const exists = db.donations.some((d) => d.id === id);
    if (!exists) {
      res.status(404).json({ error: 'Donation not found.' });
      return;
    }
    db.donations = db.donations.filter((d) => d.id !== id);
    saveDatabase(db);
    res.json({ ok: true });
  });

  // Admin: List users
  app.get('/api/users', (_req, res) => {
    const db = loadDatabase();
    res.json({ users: db.users.map(sanitizeUser) });
  });

  // Admin: Update user status
  app.patch('/api/users/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body as { status: UserStatus };
    const db = loadDatabase();
    const index = db.users.findIndex((u) => u.id === id);
    if (index === -1) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    db.users[index].status = status;
    saveDatabase(db);
    res.json({ user: sanitizeUser(db.users[index]) });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`FoodShare server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
