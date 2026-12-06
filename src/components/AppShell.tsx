import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  CalendarCheck2,
  FileBarChart2,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  TableProperties,
  WifiOff,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../contexts/AuthContext';
import { useDevicePreferences } from '../contexts/DevicePreferencesContext';
import { useInventory } from '../contexts/InventoryContext';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import type { AppRoute } from '../types/inventory';
import { formatDisplayDate, getTodayDateStr } from '../utils/dates';
import { AndroidAPKDownloadButton } from './AndroidAPKDownloadButton';
import { PWAInstallButton } from './PWAInstallButton';

interface NavItem {
  id: AppRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Product Management', icon: Package },
  { id: 'opening-stock', label: 'Opening Stock', icon: Layers },
  { id: 'stock-overview', label: 'Stock Overview', icon: TableProperties },
  { id: 'stock-in', label: 'Stock In', icon: ArrowDownToLine },
  { id: 'stock-out', label: 'Stock Out', icon: ArrowUpFromLine },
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
  const { layoutMode, smoothAnimations } = useDevicePreferences();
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

  // Layout mode classes: auto adapts at lg, mobile forces drawer mode, desktop shows persistent sidebar at md+
  const sidebarVisibilityClass =
    layoutMode === 'mobile'
      ? 'hidden'
      : layoutMode === 'desktop'
      ? 'hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0'
      : 'hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0';

  const contentOffsetClass =
    layoutMode === 'mobile' ? '' : layoutMode === 'desktop' ? 'md:pl-64' : 'lg:pl-64';

  const menuButtonVisibilityClass =
    layoutMode === 'mobile' ? 'flex' : layoutMode === 'desktop' ? 'md:hidden flex' : 'lg:hidden flex';

  const motionDuration = smoothAnimations ? 0.18 : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop / Tablet Persistent Left Sidebar */}
      <aside
        className={`no-print ${sidebarVisibilityClass} bg-slate-900 text-slate-200 border-r border-slate-800`}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-3">
          <img
            src="/icon.svg"
            alt="Stock Master Pro"
            className="w-9 h-9 rounded-xl shrink-0 border border-slate-700"
          />
          <div className="min-w-0">
            <div className="text-sm font-bold tracking-tight text-white truncate">
              Stock Master Pro
            </div>
            <div className="text-[11px] text-slate-400 truncate">{businessName}</div>
          </div>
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left whitespace-nowrap ${
                  active
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2.5">
          <AndroidAPKDownloadButton variant="sidebar" />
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
      <div className={`flex-1 ${contentOffsetClass} flex flex-col min-w-0`}>
        {/* Top Header */}
        <header className="no-print sticky top-0 z-30 h-12 sm:h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className={`${menuButtonVisibilityClass} min-h-[40px] min-w-[40px] -ml-1.5 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100`}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-semibold text-slate-900 truncate">
                {activeNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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

            <PWAInstallButton variant="header" />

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

              <AnimatePresence>
                {alertsOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setAlertsOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.97 }}
                      transition={{ duration: motionDuration, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden origin-top-right"
                    >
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
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Animated Mobile / Touch Drawer Navigation */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="no-print fixed inset-0 z-50 flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: motionDuration }}
                className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
                onClick={() => setMobileMenuOpen(false)}
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ duration: smoothAnimations ? 0.24 : 0, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-72 max-w-[85vw] bg-slate-900 text-slate-200 flex flex-col h-full shadow-2xl"
              >
                <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src="/icon.svg"
                      alt="Stock Master Pro"
                      className="w-8 h-8 rounded-lg shrink-0 border border-slate-700"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-white truncate">Stock Master Pro</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-[150px]">
                        {businessName}
                      </div>
                    </div>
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

                <div className="p-4 border-t border-slate-800 space-y-2.5">
                  <AndroidAPKDownloadButton variant="sidebar" />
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
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Smooth Page Viewport Content */}
        <main
          className={`flex-1 w-full mx-auto ${
            layoutMode === 'mobile'
              ? 'p-3 max-w-lg'
              : 'p-3 sm:p-6 lg:p-8 max-w-[1440px]'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeRoute}
              initial={smoothAnimations ? { opacity: 0, y: 6 } : false}
              animate={{ opacity: 1, y: 0 }}
              exit={smoothAnimations ? { opacity: 0, y: -4 } : undefined}
              transition={{ duration: motionDuration, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
