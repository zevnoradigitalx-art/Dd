import React, { useState } from 'react';
import { CheckCircle2, Download, LogOut, Plus, Trash2 } from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import type { DateFormatOption } from '../types/inventory';
import { getTodayDateStr } from '../utils/dates';
import { exportStockReportExcel } from '../utils/excel';
import { computeProductSnapshotForDate } from '../utils/ledger';

export const SettingsPage: React.FC = () => {
  const { user, profile, settings, logout } = useAuth();
  const {
    products,
    categories,
    companies,
    units,
    dailyIndex,
    transactions,
    physicalCounts,
    hasPendingSync,
    addCategory,
    deleteCategory,
    addCompany,
    deleteCompany,
    addCustomUnit,
    deleteCustomUnit,
    updateSettings,
  } = useInventory();
  const isOnline = useOnlineStatus();

  const [businessName, setBusinessName] = useState(
    settings?.businessName || profile?.businessName || 'My Inventory Warehouse'
  );
  const [dateFormat, setDateFormat] = useState<DateFormatOption>(
    settings?.dateFormat || 'DD MMM YYYY'
  );
  const [defaultMinStock, setDefaultMinStock] = useState(settings?.defaultMinStock ?? 5);
  const [savingSettings, setSavingSettings] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [newCategory, setNewCategory] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newUnit, setNewUnit] = useState('');

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSavedNotice(null);
    try {
      await updateSettings({
        businessName: businessName.trim() || 'My Inventory Warehouse',
        dateFormat,
        defaultMinStock,
      });
      setSavedNotice('Workspace settings saved and synced.');
    } finally {
      setSavingSettings(false);
    }
  };

  const handleFullBackupExport = async () => {
    const today = getTodayDateStr();
    const productsMap = new Map(products.map((p) => [p.id, p]));
    await exportStockReportExcel({
      businessName,
      reportTitle: 'Complete Inventory Backup',
      dateLabel: `As of ${today}`,
      filename: `StockMasterPro_Full_Backup_${today}.xlsx`,
      rows: products.map((p) => computeProductSnapshotForDate(p, today, dailyIndex)),
      transactions,
      physicalCounts,
      productsMap,
    });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* User Profile & Sync */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Profile'}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center">
                {(user?.displayName || 'U').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {profile?.displayName || user?.displayName}
              </h2>
              <p className="text-xs text-slate-500">
                {user?.email} · Account UID: <span className="font-mono-num">{user?.uid.slice(0, 10)}...</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <PWAInstallButton variant="header" />
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Cloud Sync:{' '}
            <strong className={isOnline ? 'text-emerald-700' : 'text-amber-700'}>
              {!isOnline
                ? 'Offline (Local persistence active)'
                : hasPendingSync
                ? 'Synchronizing pending writes...'
                : 'Synchronized with Cloud Firestore'}
            </strong>
          </span>
          <button
            type="button"
            onClick={handleFullBackupExport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
          >
            <Download className="w-3.5 h-3.5" />
            Download Full Excel Backup
          </button>
        </div>
      </section>

      {/* General Preferences */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-slate-900">Workspace Preferences</h3>
        {savedNotice && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            {savedNotice}
          </div>
        )}
        <form onSubmit={handleSaveSettings} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Business / Warehouse Name
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Date Format
            </label>
            <select
              value={dateFormat}
              onChange={(e) => setDateFormat(e.target.value as DateFormatOption)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="DD MMM YYYY">05 Dec 2026</option>
              <option value="YYYY-MM-DD">2026-12-05</option>
              <option value="DD/MM/YYYY">05/12/2026</option>
              <option value="MM/DD/YYYY">12/05/2026</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Default Minimum Stock Level
            </label>
            <input
              type="number"
              min={0}
              value={defaultMinStock}
              onChange={(e) => setDefaultMinStock(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
            />
          </div>

          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="px-5 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
            >
              {savingSettings ? 'Saving...' : 'Save Preferences'}
            </button>
          </div>
        </form>
      </section>

      {/* Categories, Companies, Units */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Categories */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Categories ({categories.length})</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Add category"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newCategory.trim()) return;
                await addCategory(newCategory);
                setNewCategory('');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs">
            {categories.map((c) => (
              <div key={c.id} className="py-2 flex items-center justify-between">
                <span className="truncate">{c.name}</span>
                <button
                  type="button"
                  onClick={() => deleteCategory(c.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Companies */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Companies ({companies.length})</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newCompany}
              onChange={(e) => setNewCompany(e.target.value)}
              placeholder="Add company"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newCompany.trim()) return;
                await addCompany(newCompany);
                setNewCompany('');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs">
            {companies.map((c) => (
              <div key={c.id} className="py-2 flex items-center justify-between">
                <span className="truncate">{c.name}</span>
                <button
                  type="button"
                  onClick={() => deleteCompany(c.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Units */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Units ({units.length})</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              placeholder="Custom unit"
              className="flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs uppercase"
            />
            <button
              type="button"
              onClick={async () => {
                if (!newUnit.trim()) return;
                await addCustomUnit(newUnit);
                setNewUnit('');
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs">
            {units.map((u) => (
              <div key={u.id} className="py-2 flex items-center justify-between">
                <span className="font-mono-num font-medium">
                  {u.name} {u.isDefault ? '· Default' : ''}
                </span>
                {!u.isDefault && (
                  <button
                    type="button"
                    onClick={() => deleteCustomUnit(u.id)}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
