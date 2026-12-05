/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppShell } from './components/AppShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginScreen } from './components/LoginScreen';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { InventoryProvider } from './contexts/InventoryContext';
import { DailyClosingPage } from './pages/DailyClosingPage';
import { DashboardPage } from './pages/DashboardPage';
import { PhysicalCountPage } from './pages/PhysicalCountPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { StockHistoryPage } from './pages/StockHistoryPage';
import { StockMovementPage } from './pages/StockMovementPage';
import { StockOverviewPage } from './pages/StockOverviewPage';
import type { AppRoute } from './types/inventory';

const AuthenticatedApp: React.FC = () => {
  const { user, authReady } = useAuth();
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-600">Loading Stock Master Pro...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return (
    <InventoryProvider>
      <AppShell activeRoute={activeRoute} onNavigate={setActiveRoute}>
        {activeRoute === 'dashboard' && <DashboardPage onNavigate={setActiveRoute} />}
        {activeRoute === 'products' && <ProductsPage />}
        {activeRoute === 'stock-overview' && <StockOverviewPage onNavigate={setActiveRoute} />}
        {activeRoute === 'stock-in' && (
          <StockMovementPage mode="IN" onNavigate={setActiveRoute} />
        )}
        {activeRoute === 'stock-out' && (
          <StockMovementPage mode="OUT" onNavigate={setActiveRoute} />
        )}
        {activeRoute === 'physical-count' && <PhysicalCountPage />}
        {activeRoute === 'daily-closing' && <DailyClosingPage />}
        {activeRoute === 'stock-history' && <StockHistoryPage />}
        {activeRoute === 'reports' && <ReportsPage />}
        {activeRoute === 'settings' && <SettingsPage />}
      </AppShell>
    </InventoryProvider>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AuthenticatedApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
