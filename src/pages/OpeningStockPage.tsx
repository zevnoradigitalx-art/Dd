import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  Printer,
  Save,
  ScanBarcode,
  Search,
  X,
} from 'lucide-react';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import type { AppRoute } from '../types/inventory';
import { formatDisplayDate, getTodayDateStr } from '../utils/dates';
import { exportStockReportExcel } from '../utils/excel';
import { computeProductSnapshotForDate, groupTotalsByUnit } from '../utils/ledger';

interface OpeningStockPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const OpeningStockPage: React.FC<OpeningStockPageProps> = ({ onNavigate }) => {
  const { settings, profile } = useAuth();
  const { products, dailyIndex, closingReports, setOpeningStocksBatch } = useInventory();

  const today = getTodayDateStr();
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const [selectedDate, setSelectedDate] = useState(today);
  const [search, setSearch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [draftOpenings, setDraftOpenings] = useState<Record<string, string>>({});
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isClosedDay = useMemo(
    () => closingReports.some((r) => r.date === selectedDate && r.status === 'CLOSED'),
    [closingReports, selectedDate]
  );

  const snapshots = useMemo(
    () => products.map((p) => computeProductSnapshotForDate(p, selectedDate, dailyIndex)),
    [products, selectedDate, dailyIndex]
  );

  const filteredSnapshots = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return snapshots;
    return snapshots.filter(
      (s) =>
        s.product.name.toLowerCase().includes(q) ||
        (s.product.barcode && s.product.barcode.toLowerCase().includes(q)) ||
        s.product.company.toLowerCase().includes(q) ||
        s.product.category.toLowerCase().includes(q)
    );
  }, [snapshots, search]);

  const pendingChanges = useMemo(() => {
    const changes: Array<{ productId: string; openingStock: number }> = [];
    for (const snap of snapshots) {
      const raw = draftOpenings[snap.product.id];
      if (raw === undefined || raw === '') continue;
      const num = Number(raw);
      if (Number.isFinite(num) && num >= 0 && num !== snap.openingStock) {
        changes.push({ productId: snap.product.id, openingStock: num });
      }
    }
    return changes;
  }, [snapshots, draftOpenings]);

  const previewSnapshots = useMemo(() => {
    return filteredSnapshots.map((s) => {
      const raw = draftOpenings[s.product.id];
      const hasEdit = raw !== undefined && raw !== '';
      const opening = hasEdit ? Math.max(0, Number(raw) || 0) : s.openingStock;
      const closing = Math.max(0, opening + s.stockIn - s.stockOut + s.adjustmentNet);
      return {
        ...s,
        openingStock: opening,
        closingStock: closing,
        isEdited: hasEdit && opening !== s.openingStock,
      };
    });
  }, [filteredSnapshots, draftOpenings]);

  const unitTotals = useMemo(() => groupTotalsByUnit(previewSnapshots), [previewSnapshots]);

  const handleSaveAll = async () => {
    if (saving || pendingChanges.length === 0 || isClosedDay) return;
    setErrorMsg(null);
    setFeedback(null);
    setSaving(true);
    try {
      await setOpeningStocksBatch(
        selectedDate,
        pendingChanges.map((c) => ({
          ...c,
          reason: reason.trim() || 'Opening stock entry',
        }))
      );
      setFeedback(
        `Saved Opening Stock for ${pendingChanges.length} ${
          pendingChanges.length === 1 ? 'product' : 'products'
        } on ${formatDisplayDate(selectedDate, dateFormat)}. Closing = Opening + In − Out updated.`
      );
      setDraftOpenings({});
      setReason('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save opening stock');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    await exportStockReportExcel({
      businessName,
      reportTitle: 'Opening & Closing Stock Sheet',
      dateLabel: formatDisplayDate(selectedDate, dateFormat),
      filename: `Opening_Stock_${selectedDate}.xlsx`,
      rows: previewSnapshots,
    });
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle="Opening Stock Register"
        dateRangeLabel={`Date: ${formatDisplayDate(selectedDate, dateFormat)}`}
      />

      {/* Top Controls */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Opening Stock Entry</h2>
            <p className="text-xs text-slate-500">
              Formula: <strong className="text-slate-700">Closing = Opening + Stock In − Stock Out</strong>. Once closed, Closing automatically carries into the next day&apos;s Opening.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              max={today}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setDraftOpenings({});
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
            />
            <button
              type="button"
              onClick={handleExport}
              disabled={previewSnapshots.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800"
            >
              <Printer className="w-3.5 h-3.5" />
              Print A4
            </button>
          </div>
        </div>

        {isClosedDay && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                <strong>{formatDisplayDate(selectedDate, dateFormat)}</strong> is closed. Opening is locked from previous Closing. Use <strong>Action → Correct</strong> in Stock Overview or Daily Closing to fix any mistake.
              </span>
            </span>
            <button
              type="button"
              onClick={() => onNavigate('stock-overview')}
              className="font-semibold underline"
            >
              Go to Stock Overview
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-7 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product by name, barcode, or company..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={() => setScannerOpen(true)}
              aria-label="Scan barcode"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <ScanBarcode className="w-5 h-5" />
            </button>
          </div>

          <div className="md:col-span-5 flex gap-2">
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional note (e.g. Initial godown stock)"
              disabled={isClosedDay}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs disabled:bg-slate-50"
            />
            <button
              type="button"
              disabled={saving || pendingChanges.length === 0 || isClosedDay}
              onClick={handleSaveAll}
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : `Save Opening (${pendingChanges.length})`}
            </button>
          </div>
        </div>

        {feedback && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {feedback}
            </span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Opening Stock Register Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {previewSnapshots.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">No saved products found.</p>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white"
            >
              Add Products First
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Unit</th>
                    <th className="py-3 px-4 text-right">Opening Stock</th>
                    <th className="py-3 px-4 text-right">+ Stock In</th>
                    <th className="py-3 px-4 text-right">− Stock Out</th>
                    <th className="py-3 px-4 text-right">= Closing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewSnapshots.map((s) => (
                    <tr
                      key={s.product.id}
                      className={s.isEdited ? 'bg-blue-50/50' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900">{s.product.name}</div>
                        <div className="text-[11px] text-slate-500">
                          {s.product.category}
                          {s.product.barcode ? ` · ${s.product.barcode}` : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{s.product.company}</td>
                      <td className="py-2.5 px-4 font-mono-num font-medium text-slate-700">
                        {s.product.unit}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          disabled={isClosedDay}
                          value={draftOpenings[s.product.id] ?? String(s.openingStock)}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) =>
                            setDraftOpenings((prev) => ({
                              ...prev,
                              [s.product.id]: e.target.value,
                            }))
                          }
                          className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-right font-mono-num font-semibold text-slate-900 bg-white disabled:bg-slate-100"
                        />
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num text-emerald-700">
                        +{s.stockIn}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num text-red-700">
                        −{s.stockOut}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num font-bold text-slate-900">
                        {s.closingStock} {s.product.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden divide-y divide-slate-100">
              {previewSnapshots.map((s) => (
                <div
                  key={s.product.id}
                  className={`p-3.5 space-y-2.5 ${s.isEdited ? 'bg-blue-50/50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {s.product.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {s.product.company} · {s.product.category}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs font-bold text-slate-900 whitespace-nowrap">
                      Close: {s.closingStock} {s.product.unit}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 font-mono-num text-xs">
                      <span className="text-emerald-700">+{s.stockIn} In</span>
                      <span className="text-slate-300">|</span>
                      <span className="text-red-700">−{s.stockOut} Out</span>
                    </div>
                    <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <span>Open:</span>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        disabled={isClosedDay}
                        value={draftOpenings[s.product.id] ?? String(s.openingStock)}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) =>
                          setDraftOpenings((prev) => ({
                            ...prev,
                            [s.product.id]: e.target.value,
                          }))
                        }
                        className="w-20 px-2 py-1.5 rounded-lg border border-slate-300 text-right font-mono-num font-semibold text-slate-900 bg-white disabled:bg-slate-100"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* Totals Grouped by Unit */}
      {unitTotals.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
          <h3 className="text-xs font-semibold text-slate-700 mb-3">
            Opening &amp; Closing Totals by Unit
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-num text-xs">
            {unitTotals.map((u) => (
              <div key={u.unit} className="rounded-lg bg-slate-50 border border-slate-200 p-3">
                <div className="font-semibold text-slate-700">{u.unit}</div>
                <div className="mt-1 text-slate-600">
                  Open: <strong className="text-slate-900">{u.openingStock}</strong>
                </div>
                <div className="text-slate-600">
                  Close: <strong className="text-slate-900">{u.closingStock}</strong>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Save Opening CTA */}
      {!isClosedDay && (
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 py-2.5">
          <button
            type="button"
            disabled={saving || pendingChanges.length === 0}
            onClick={handleSaveAll}
            className="w-full h-11 rounded-xl bg-blue-600 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40"
          >
            <Save className="w-4 h-4" />
            {saving
              ? 'Saving Opening Stock...'
              : `Save Opening Stock (${pendingChanges.length} updated)`}
          </button>
        </div>
      )}

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(code) => setSearch(code)}
      />
    </div>
  );
};
