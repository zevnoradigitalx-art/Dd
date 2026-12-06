/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { InstallPromptBanner } from './components/InstallPromptBanner';
import { LoginScreen } from './components/LoginScreen';
import { SplashScreen } from './components/SplashScreen';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DevicePreferencesProvider } from './contexts/DevicePreferencesContext';
import { InventoryProvider } from './contexts/InventoryContext';
import {
  hideNativeSplashScreen,
  initNativeCapacitorShell,
  registerAndroidBackHandler,
} from './native/capacitorBridge';
import type { AppRoute } from './types/inventory';

const loadDashboard = () => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }));
const loadProducts = () => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }));
const loadOpeningStock = () =>
  import('./pages/OpeningStockPage').then((m) => ({ default: m.OpeningStockPage }));
const loadStockOverview = () =>
  import('./pages/StockOverviewPage').then((m) => ({ default: m.StockOverviewPage }));
const loadStockMovement = () =>
  import('./pages/StockMovementPage').then((m) => ({ default: m.StockMovementPage }));
const loadDailyClosing = () =>
  import('./pages/DailyClosingPage').then((m) => ({ default: m.DailyClosingPage }));
const loadStockHistory = () =>
  import('./pages/StockHistoryPage').then((m) => ({ default: m.StockHistoryPage }));
const loadReports = () => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }));
const loadSettings = () => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }));

const DashboardPage = lazy(loadDashboard);
const ProductsPage = lazy(loadProducts);
const OpeningStockPage = lazy(loadOpeningStock);
const StockOverviewPage = lazy(loadStockOverview);
const StockMovementPage = lazy(loadStockMovement);
const DailyClosingPage = lazy(loadDailyClosing);
const StockHistoryPage = lazy(loadStockHistory);
const ReportsPage = lazy(loadReports);
const SettingsPage = lazy(loadSettings);

export function prefetchAllAppModules(): Promise<void> {
  return Promise.all([
    loadDashboard(),
    loadProducts(),
    loadOpeningStock(),
    loadStockOverview(),
    loadStockMovement(),
    loadDailyClosing(),
    loadStockHistory(),
    loadReports(),
    loadSettings(),
  ]).then(() => undefined);
}

const PageSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="h-24 rounded-xl bg-white border border-slate-200" />
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="h-28 rounded-xl bg-white border border-slate-200" />
      <div className="h-28 rounded-xl bg-white border border-slate-200" />
      <div className="h-28 rounded-xl bg-white border border-slate-200" />
    </div>
    <div className="h-64 rounded-xl bg-white border border-slate-200" />
  </div>
);

const AuthenticatedApp: React.FC = () => {
  const { user, authReady } = useAuth();
  const [routeHistory, setRouteHistory] = useState<AppRoute[]>(['dashboard']);
  const [splashMinDone, setSplashMinDone] = useState(false);
  const [exitToast, setExitToast] = useState(false);
  const lastBackPressRef = useRef<number>(0);

  const activeRoute = routeHistory[routeHistory.length - 1] || 'dashboard';

  const navigateTo = useCallback((nextRoute: AppRoute) => {
    setRouteHistory((prev) => {
      if (prev[prev.length - 1] === nextRoute) return prev;
      return [...prev.slice(-14), nextRoute];
    });
  }, []);

  useEffect(() => {
    let cleanupShell = () => {};
    void initNativeCapacitorShell().then((fn) => {
      cleanupShell = fn;
    });
    const timer = window.setTimeout(() => setSplashMinDone(true), 650);
    return () => {
      window.clearTimeout(timer);
      cleanupShell();
    };
  }, []);

  // Warm lazy page chunks quietly in the background after login so navigation feels instant
  useEffect(() => {
    if (!user) return;
    const idleTimer = window.setTimeout(() => {
      void prefetchAllAppModules();
    }, 1500);
    return () => window.clearTimeout(idleTimer);
  }, [user]);

  const showSplash = !splashMinDone || !authReady;

  useEffect(() => {
    if (!showSplash) {
      void hideNativeSplashScreen();
    }
  }, [showSplash]);

  useEffect(() => {
    let cleanupBack = () => {};
    void registerAndroidBackHandler(() => {
      if (routeHistory.length > 1) {
        setRouteHistory((prev) => prev.slice(0, -1));
        return true;
      }
      if (activeRoute !== 'dashboard') {
        setRouteHistory(['dashboard']);
        return true;
      }
      const now = Date.now();
      if (now - lastBackPressRef.current < 2000) {
        return false; // Let Capacitor App.exitApp() close gracefully on second press
      }
      lastBackPressRef.current = now;
      setExitToast(true);
      window.setTimeout(() => setExitToast(false), 1800);
      return true;
    }).then((fn) => {
      cleanupBack = fn;
    });
    return () => cleanupBack();
  }, [routeHistory.length, activeRoute]);

  return (
    <>
      <SplashScreen visible={showSplash} />
      {!showSplash && <InstallPromptBanner />}
      {exitToast && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium shadow-lg">
          Press back again to exit
        </div>
      )}
      {authReady &&
        (!user ? (
          <LoginScreen />
        ) : (
          <InventoryProvider>
            <AppShell activeRoute={activeRoute} onNavigate={navigateTo}>
              <Suspense fallback={<PageSkeleton />}>
                {activeRoute === 'dashboard' && <DashboardPage onNavigate={navigateTo} />}
                {activeRoute === 'products' && <ProductsPage />}
                {activeRoute === 'opening-stock' && <OpeningStockPage onNavigate={navigateTo} />}
                {activeRoute === 'stock-overview' && <StockOverviewPage onNavigate={navigateTo} />}
                {activeRoute === 'stock-in' && (
                  <StockMovementPage mode="IN" onNavigate={navigateTo} />
                )}
                {activeRoute === 'stock-out' && (
                  <StockMovementPage mode="OUT" onNavigate={navigateTo} />
                )}
                {activeRoute === 'daily-closing' && <DailyClosingPage />}
                {activeRoute === 'stock-history' && <StockHistoryPage />}
                {activeRoute === 'reports' && <ReportsPage />}
                {activeRoute === 'settings' && <SettingsPage />}
              </Suspense>
            </AppShell>
          </InventoryProvider>
        ))}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <DevicePreferencesProvider>
        <AuthProvider>
          <AuthenticatedApp />
        </AuthProvider>
      </DevicePreferencesProvider>
    </ErrorBoundary>
  );
}
