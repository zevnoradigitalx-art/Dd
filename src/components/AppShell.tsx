import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  CalendarCheck2,
  ClipboardCheck,
  FileBarChart2,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  TableProperties,
  WifiOff,
  X,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import type { AppRoute } from '../types/inventory';
import { formatDisplayDate, getTodayDateStr } from '../utils/dates';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'stock-overview', label: 'Stock Overview', icon: TableProperties },
  { id: 'stock-in', label: 'Stock In', icon: ArrowDownToLine },
  { id: 'stock-out', label: 'Stock Out', icon: ArrowUpFromLine },
  { id: 'physical-count', label: 'Physical Stock Count', icon: ClipboardCheck },
  { id: 'daily-closing', label: 'Daily Closing', icon: CalendarCheck2 },
  { id: 'stock-history', label: 'Stock History', icon: History },
  { id: 'reports', label: 'Reports', icon: FileBarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface AppShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeRoute,
  onNavigate,
  children,
}) => {
  const { user, profile, settings, logout } = useAuth();
  const { products, hasPendingSync } = useInventory();
  const isOnline = useOnlineStatus();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const today = getTodayDateStr();
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const alertProducts = useMemo(
    () => products.filter((p) => p.currentStock <= p.minStock),
    [products]
  );

  const activeNav = NAV_ITEMS.find((n) => n.id === activeRoute) || NAV_ITEMS[0];

  const handleSelectRoute = (route: AppRoute) => {
    onNavigate(route);
    setMobileMenuOpen(false);
    setAlertsOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Left Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900 text-slate-200 border-r border-slate-800">
        <div className="px-5 py-5 border-b border-slate-800">
          <div className="text-base font-bold tracking-tight text-white truncate">
            Stock Master Pro
          </div>
          <div className="text-xs text-slate-400 truncate mt-0.5">{businessName}</div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectRoute(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <PWAInstallButton variant="sidebar" />
          <div className="flex items-center gap-3">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'User avatar'}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {(user?.displayName || 'U').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {profile?.displayName || user?.displayName || 'Account'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign Out"
              aria-label="Sign Out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-slate-900 truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs font-mono-num text-slate-500 whitespace-nowrap">
              {formatDisplayDate(today, settings?.dateFormat || 'DD MMM YYYY')}
            </span>

            {!isOnline && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
                <WifiOff className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            {isOnline && hasPendingSync && (
              <span className="text-xs font-medium text-blue-600 whitespace-nowrap">
                Syncing...
              </span>
            )}

            <div className="hidden sm:block">
              <PWAInstallButton variant="header" />
            </div>

            {/* Alerts Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((v) => !v)}
                aria-label="Stock alerts"
                className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {alertProducts.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-mono-num font-semibold flex items-center justify-center">
                    {alertProducts.length > 99 ? '99+' : alertProducts.length}
                  </span>
                )}
              </button>

              {alertsOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setAlertsOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        Stock Alerts ({alertProducts.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleSelectRoute('stock-overview')}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        View Register
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {alertProducts.length === 0 ? (
                        <div className="p-4 text-xs text-slate-500 text-center">
                          All products are above minimum stock levels.
                        </div>
                      ) : (
                        alertProducts.slice(0, 12).map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleSelectRoute('stock-in')}
                            className="w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {p.name}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {p.company} · Min {p.minStock} {p.unit}
                              </p>
                            </div>
                            <span
                              className={`text-xs font-mono-num font-semibold whitespace-nowrap ${
                                p.currentStock <= 0 ? 'text-red-600' : 'text-amber-600'
                              }`}
                            >
                              {p.currentStock} {p.unit}
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-slate-900 text-slate-200 flex flex-col h-full shadow-2xl">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <div>
                  <div className="text-base font-bold text-white">Stock Master Pro</div>
                  <div className="text-xs text-slate-400 truncate max-w-[180px]">{businessName}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectRoute(item.id)}
                      className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                        active
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-slate-800 space-y-3">
                <PWAInstallButton variant="sidebar" />
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      {profile?.displayName || user?.displayName}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 text-xs font-medium text-white hover:bg-slate-700"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
