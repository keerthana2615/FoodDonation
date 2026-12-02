import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck, UserPlus } from 'lucide-react';
import { GENERATED_IMAGES } from '../constants/assets';
import { api } from '../services/api';
import type { DonorOrganizationType, UserAccount, UserRole } from '../types';
import { ResilientImage } from '../components/ResilientImage';

interface AuthPageProps {
  initialMode?: 'login' | 'register';
  onAuthenticated: (user: UserAccount) => void;
  onCancel: () => void;
}

const DEMO_ACCOUNTS: {
  label: string;
  roleTitle: string;
  email: string;
  password: string;
  description: string;
}[] = [
  {
    label: 'Donor Demo',
    roleTitle: 'GreenLeaf Bistro & Catering',
    email: 'donor@greenleaf.org',
    password: 'password123',
    description: 'Post surplus food, manage donor batches, view pickup PINs.',
  },
  {
    label: 'NGO Demo',
    roleTitle: 'HopeKitchen Community Relief',
    email: 'ngo@hopekitchen.org',
    password: 'password123',
    description: 'Browse live listings, claim food batches, dispatch drivers.',
  },
  {
    label: 'Admin Demo',
    roleTitle: 'FoodShare Operations Hub',
    email: 'admin@foodshare.org',
    password: 'password123',
    description: 'Verify NGOs, monitor all pickups, export platform reports.',
  },
];

export function AuthPage({
  initialMode = 'login',
  onAuthenticated,
  onCancel,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Registration fields
  const [role, setRole] = useState<UserRole>('donor');
  const [name, setName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [organizationType, setOrganizationType] = useState<DonorOrganizationType>('Restaurant');
  const [registrationId, setRegistrationId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('San Francisco');
  const [password, setPassword] = useState('');

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user } = await api.login(loginEmail, loginPassword);
      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSignIn = async (demoEmail: string, demoPassword: string) => {
    setError(null);
    setLoading(true);
    try {
      const { user } = await api.login(demoEmail, demoPassword);
      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in to demo account.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const { user } = await api.register({
        name,
        email,
        password,
        role,
        organizationName,
        organizationType: role === 'donor' ? organizationType : undefined,
        registrationId: role === 'ngo' ? registrationId : undefined,
        phone,
        address,
        city,
      });
      onAuthenticated(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to register account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#FAFBF9] py-10 px-6">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Context & Quick Demo Panel */}
        <div className="lg:col-span-5 bg-[#0F2417] text-white rounded-2xl overflow-hidden flex flex-col justify-between border border-[#1D3B28]">
          <div className="relative h-56 sm:h-64 overflow-hidden">
            <ResilientImage
              src={GENERATED_IMAGES.communityDelivery}
              alt="Volunteers coordinating local food redistribution"
              className="w-full h-full object-cover"
              fallbackLabel="FoodShare Partner Network"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F2417] via-[#0F2417]/50 to-transparent" />
            <div className="absolute bottom-4 left-6 right-6">
              <p className="text-xs font-semibold text-[#86EFAC]">Unified Partner Access</p>
              <h1 className="text-2xl font-bold mt-1">
                {mode === 'login'
                  ? 'Welcome back to FoodShare'
                  : 'Join the FoodShare network'}
              </h1>
            </div>
          </div>

          <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
            <p className="text-sm text-[#C8D8CC] leading-relaxed">
              One account connects you directly to your Donor, NGO, or Administrator workspace—with
              real-time surplus listings, volunteer dispatch, and pickup verification.
            </p>

            <div className="space-y-3 pt-2 border-t border-[#1D3B28]">
              <p className="text-xs font-semibold text-[#86EFAC] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Instant Role Preview (1-Click Sign In)</span>
              </p>
              <div className="space-y-2.5">
                {DEMO_ACCOUNTS.map((demo) => (
                  <button
                    key={demo.email}
                    type="button"
                    disabled={loading}
                    onClick={() => handleDemoSignIn(demo.email, demo.password)}
                    className="w-full text-left p-3 rounded-xl bg-[#163322] hover:bg-[#1E442D] border border-[#254D35] transition-colors flex items-center justify-between gap-3 disabled:opacity-60"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {demo.label} · {demo.roleTitle}
                      </p>
                      <p className="text-xs text-[#A3BCB0] truncate mt-0.5">{demo.description}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#86EFAC] shrink-0" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between text-xs text-[#8AA392]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#4ADE80]" />
                <span>Verified role-based workflows</span>
              </span>
              <button
                type="button"
                onClick={onCancel}
                className="text-white hover:underline underline-offset-4"
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-7 bg-white border border-[#DCE6DD] rounded-2xl p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-[#E2E8E2]">
            <div className="inline-flex p-1 bg-[#F2F6F3] rounded-lg border border-[#DCE6DD]">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('login');
                }}
                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'login'
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-[#4B5E51] hover:text-[#0F1F14]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('register');
                }}
                className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap ${
                  mode === 'register'
                    ? 'bg-white text-[#14532D] shadow-xs'
                    : 'text-[#4B5E51] hover:text-[#0F1F14]'
                }`}
              >
                Register Account
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-sm text-[#991B1B]"
            >
              {error}
            </div>
          ) : null}

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="mt-6 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#0F1F14]">Sign in to your account</h2>
                <p className="text-sm text-[#4B5E51] mt-1">
                  Access your Donor, NGO, or Administrator dashboard.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-email" className="block text-sm font-medium text-[#0F1F14]">
                  Work or Personal Email
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="name@organization.org"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-medium text-[#0F1F14]"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full px-3.5 py-2.5 pr-10 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#4B5E51] hover:text-[#0F1F14]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Sign In to Workspace'}
              </button>

              <p className="text-xs text-[#4B5E51] text-center">
                New restaurant, hostel, or NGO?{' '}
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className="font-semibold text-[#15803D] hover:underline"
                >
                  Create a free partner account
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="mt-6 space-y-5">
              <div>
                <h2 className="text-2xl font-bold text-[#0F1F14]">Create your partner account</h2>
                <p className="text-sm text-[#4B5E51] mt-1">
                  Select your role to unlock the matching FoodShare workspace.
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-[#0F1F14]">Account Role</span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('donor')}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      role === 'donor'
                        ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                        : 'border-[#DCE6DD] bg-white text-[#3B5242] hover:bg-[#FAFBF9]'
                    }`}
                  >
                    <p className="text-sm font-semibold">Food Donor</p>
                    <p className="text-xs text-[#4B5E51] mt-0.5">
                      Restaurant, hotel, hostel, or individual
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('ngo')}
                    className={`p-3 rounded-lg border text-left transition-colors ${
                      role === 'ngo'
                        ? 'border-[#15803D] bg-[#F0FDF4] text-[#14532D]'
                        : 'border-[#DCE6DD] bg-white text-[#3B5242] hover:bg-[#FAFBF9]'
                    }`}
                  >
                    <p className="text-sm font-semibold">NGO / Relief Partner</p>
                    <p className="text-xs text-[#4B5E51] mt-0.5">
                      Shelter, food bank, or community kitchen
                    </p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-name" className="block text-sm font-medium text-[#0F1F14]">
                    Contact Full Name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-org" className="block text-sm font-medium text-[#0F1F14]">
                    {role === 'ngo' ? 'NGO / Shelter Name' : 'Organization or Donor Name'}
                  </label>
                  <input
                    id="reg-org"
                    type="text"
                    required
                    value={organizationName}
                    onChange={(e) => setOrganizationName(e.target.value)}
                    placeholder={role === 'ngo' ? 'Bay Community Kitchen' : 'Sunrise Grand Hotel'}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {role === 'donor' ? (
                  <div className="space-y-1.5">
                    <label htmlFor="reg-type" className="block text-sm font-medium text-[#0F1F14]">
                      Donor Type
                    </label>
                    <select
                      id="reg-type"
                      value={organizationType}
                      onChange={(e) => setOrganizationType(e.target.value as DonorOrganizationType)}
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    >
                      <option value="Restaurant">Restaurant</option>
                      <option value="Hotel">Hotel / Banquet</option>
                      <option value="Hostel">Hostel / Campus Dining</option>
                      <option value="Bakery">Bakery / Cafe</option>
                      <option value="Individual">Individual Donor</option>
                    </select>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <label htmlFor="reg-ngoid" className="block text-sm font-medium text-[#0F1F14]">
                      NGO Registration ID
                    </label>
                    <input
                      id="reg-ngoid"
                      type="text"
                      required
                      value={registrationId}
                      onChange={(e) => setRegistrationId(e.target.value)}
                      placeholder="NGO-94105-CA"
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="reg-phone" className="block text-sm font-medium text-[#0F1F14]">
                    Phone Number
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (415) 555-0190"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="reg-address" className="block text-sm font-medium text-[#0F1F14]">
                    Street Address
                  </label>
                  <input
                    id="reg-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="250 Mission Street"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-city" className="block text-sm font-medium text-[#0F1F14]">
                    City
                  </label>
                  <input
                    id="reg-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="San Francisco"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="reg-email" className="block text-sm font-medium text-[#0F1F14]">
                    Email Address
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="contact@partner.org"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="reg-password" className="block text-sm font-medium text-[#0F1F14]">
                    Password
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full px-3.5 py-2 text-sm bg-white border border-[#C6D8C8] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <UserPlus className="w-4 h-4" />
                <span>{loading ? 'Creating account...' : 'Complete Registration'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
