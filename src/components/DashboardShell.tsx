import { useState, type ReactNode } from 'react';
import {
  ClipboardList,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  PackagePlus,
  ShieldCheck,
  Truck,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { AppView, UserAccount } from '../types';

export interface SidebarNavItem {
  id: string;
  label: string;
  icon: 'dashboard' | 'donate' | 'listings' | 'tracking' | 'admin' | 'users' | 'orders';
  active?: boolean;
  onClick: () => void;
}

interface DashboardShellProps {
  user: UserAccount;
  breadcrumb: string;
  title: string;
  subtitle?: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
  };
  navItems: SidebarNavItem[];
  onNavigate: (view: AppView) => void;
  onLogout: () => void;
  children: ReactNode;
}

function NavIcon({ kind }: { kind: SidebarNavItem['icon'] }) {
  const cls = 'w-4 h-4 shrink-0';
  switch (kind) {
    case 'dashboard':
      return <LayoutDashboard className={cls} />;
    case 'donate':
      return <PackagePlus className={cls} />;
    case 'listings':
      return <UtensilsCrossed className={cls} />;
    case 'tracking':
      return <Truck className={cls} />;
    case 'admin':
      return <ShieldCheck className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'orders':
      return <ClipboardList className={cls} />;
  }
}

export function DashboardShell({
  user,
  breadcrumb,
  title,
  subtitle,
  primaryAction,
  navItems,
  onNavigate,
  onLogout,
  children,
}: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleLabel =
    user.role === 'admin'
      ? 'Platform Administrator'
      : user.role === 'ngo'
      ? 'Verified NGO Partner'
      : user.organizationType || 'Food Donor';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F2417] text-[#E6EFE8]">
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#1D3B28]">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="text-xl font-bold tracking-tight text-white font-display whitespace-nowrap"
        >
          FoodShare
        </button>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-2 text-[#B7C9BC] hover:text-white"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-5 py-4 border-b border-[#1D3B28]">
        <p className="text-sm font-semibold text-white truncate">{user.organizationName}</p>
        <p className="text-xs text-[#9BB3A2] mt-0.5 truncate">
          {user.name} · {roleLabel}
        </p>
      </div>

      <nav aria-label="Workspace Navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              item.onClick();
            }}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
              item.active
                ? 'bg-[#15803D] text-white'
                : 'text-[#C8D8CC] hover:bg-[#183523] hover:text-white'
            }`}
          >
            <NavIcon kind={item.icon} />
            <span className="truncate">{item.label}</span>
          </button>
        ))}

        <div className="pt-4 mt-4 border-t border-[#1D3B28] space-y-1">
          <p className="px-3 pb-1 text-xs font-medium text-[#7F9B88]">Connected Modules</p>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onNavigate('listings');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#C8D8CC] hover:bg-[#183523] hover:text-white transition-colors whitespace-nowrap"
          >
            <UtensilsCrossed className="w-4 h-4 shrink-0" />
            <span>NGO Food Listings</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onNavigate('donate');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#C8D8CC] hover:bg-[#183523] hover:text-white transition-colors whitespace-nowrap"
          >
            <PackagePlus className="w-4 h-4 shrink-0" />
            <span>Donate Food</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onNavigate('tracking');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#C8D8CC] hover:bg-[#183523] hover:text-white transition-colors whitespace-nowrap"
          >
            <Truck className="w-4 h-4 shrink-0" />
            <span>Pickup Tracking</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              onNavigate('home');
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#C8D8CC] hover:bg-[#183523] hover:text-white transition-colors whitespace-nowrap"
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Public Home</span>
          </button>
        </div>
      </nav>

      <div className="p-3 border-t border-[#1D3B28]">
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#D1DED4] hover:bg-[#183523] hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFBF9] text-[#0F1F14]">
      <aside className="hidden lg:block w-64 shrink-0 border-r border-[#DCE6DD]">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 max-w-[85vw] h-full shadow-xl">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        </div>
      ) : null}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E2E8E2] px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar navigation"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DCE6DD] text-[#14532D] hover:bg-[#F0FDF4]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <p className="text-sm text-[#4B5E51] truncate">{breadcrumb}</p>
          </div>

          {primaryAction ? (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#15803D] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {primaryAction.label}
            </button>
          ) : null}
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E2E8E2]">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F1F14]">
                {title}
              </h1>
              {subtitle ? <p className="text-sm text-[#4B5E51] mt-1">{subtitle}</p> : null}
            </div>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
