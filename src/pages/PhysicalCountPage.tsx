import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  Printer,
  ScanBarcode,
  Search,
  X,
} from 'lucide-react';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { FIELD_LIMITS, type ProductDailySnapshot } from '../types/inventory';
import { formatDisplayDate, getTodayDateStr } from '../utils/dates';
import { exportStockReportExcel } from '../utils/excel';
import { computeProductSnapshotForDate } from '../utils/ledger';

export const PhysicalCountPage: React.FC = () => {
  const { settings, profile } = useAuth();
  const { products, dailyIndex, physicalCounts, submitPhysicalCount } = useInventory();

  const today = getTodayDateStr();
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const [date, setDate] = useState(today);
  const [search, setSearch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [enteredQty, setEnteredQty] = useState<Record<string, string>>({});
  const [confirmItem, setConfirmItem] = useState<{
    snap: ProductDailySnapshot;
    physicalQty: number;
    difference: number;
    status: 'Matched' | 'Shortage' | 'Excess';
  } | null>(null);
  const [reason, setReason] = useState('');
  const [applyAdjustment, setApplyAdjustment] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const snapshots = useMemo(
    () => products.map((p) => computeProductSnapshotForDate(p, date, dailyIndex)),
    [products, date, dailyIndex]
  );

  const filteredSnapshots = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return snapshots;
    return snapshots.filter(
      (s) =>
        s.product.name.toLowerCase().includes(q) ||
        (s.product.barcode && s.product.barcode.toLowerCase().includes(q)) ||
        s.product.company.toLowerCase().includes(q)
    );
  }, [snapshots, search]);

  const dateCounts = useMemo(
    () => physicalCounts.filter((pc) => pc.date === date),
    [physicalCounts, date]
  );

  const productsMap = useMemo(() => {
    const m = new Map<string, (typeof products)[number]>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const openConfirmModal = (snap: ProductDailySnapshot) => {
    const raw = enteredQty[snap.product.id];
    const physicalQty = raw === undefined || raw === '' ? snap.closingStock : Math.max(0, Number(raw));
    const difference = physicalQty - snap.closingStock;
    const status = difference === 0 ? 'Matched' : difference < 0 ? 'Shortage' : 'Excess';
    setConfirmItem({ snap, physicalQty, difference, status });
    setReason('');
    setApplyAdjustment(difference !== 0);
  };

  const handleConfirmSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmItem) return;
    setSubmitting(true);
    try {
      await submitPhysicalCount({
        productId: confirmItem.snap.product.id,
        date,
        physicalQuantity: confirmItem.physicalQty,
        reason: reason || `Physical count (${confirmItem.status})`,
        applyAdjustment,
      });
      setFeedback(
        `Saved physical count for "${confirmItem.snap.product.name}" (${confirmItem.status}${
          confirmItem.difference !== 0 && applyAdjustment ? ' — stock adjusted' : ''
        }).`
      );
      setConfirmItem(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = async () => {
    await exportStockReportExcel({
      businessName,
      reportTitle: 'Physical Stock Count & Difference Report',
      dateLabel: formatDisplayDate(date, dateFormat),
      filename: `Physical_Count_${date}.xlsx`,
      rows: filteredSnapshots.map((s) => {
        const latestCount = dateCounts.find((c) => c.productId === s.product.id);
        return {
          ...s,
          difference: latestCount ? latestCount.difference : 0,
          status: latestCount ? latestCount.status : 'Not Counted',
        };
      }),
      physicalCounts: dateCounts,
      productsMap,
    });
  };

  return (
    <div className="space-y-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle="Physical Stock Count Report"
        dateRangeLabel={`Count Date: ${formatDisplayDate(date, dateFormat)}`}
      />

      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Physical Stock Verification</h2>
            <p className="text-xs text-slate-500">
              Difference = Physical Quantity − System Quantity. Confirm before applying adjustments.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={date}
              max={today}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
            />
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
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
              Print Report
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or barcode for physical count..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            aria-label="Scan barcode"
          >
            <ScanBarcode className="w-5 h-5" />
          </button>
        </div>

        {feedback && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {feedback}
            </span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Physical Entry Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4 text-right">System Qty</th>
                <th className="py-3 px-4 text-right">Physical Qty</th>
                <th className="py-3 px-4 text-right">Difference</th>
                <th className="py-3 px-4">Status</th>
                <th className="no-print py-3 px-4 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSnapshots.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No products available for physical count.
                  </td>
                </tr>
              ) : (
                filteredSnapshots.map((s) => {
                  const rawVal = enteredQty[s.product.id];
                  const hasInput = rawVal !== undefined && rawVal !== '';
                  const physVal = hasInput ? Math.max(0, Number(rawVal)) : s.closingStock;
                  const diff = physVal - s.closingStock;
                  const status = diff === 0 ? 'Matched' : diff < 0 ? 'Shortage' : 'Excess';

                  return (
                    <tr key={s.product.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-slate-900">{s.product.name}</div>
                        <div className="text-[11px] text-slate-500">{s.product.company}</div>
                      </td>
                      <td className="py-2.5 px-4 font-mono-num">{s.product.unit}</td>
                      <td className="py-2.5 px-4 text-right font-mono-num font-semibold text-slate-900">
                        {s.closingStock}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={rawVal ?? ''}
                          placeholder={String(s.closingStock)}
                          onChange={(e) =>
                            setEnteredQty((prev) => ({ ...prev, [s.product.id]: e.target.value }))
                          }
                          className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-right font-mono-num text-xs bg-white"
                        />
                      </td>
                      <td
                        className={`py-2.5 px-4 text-right font-mono-num font-semibold ${
                          diff === 0
                            ? 'text-slate-500'
                            : diff < 0
                            ? 'text-red-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {diff > 0 ? `+${diff}` : diff}
                      </td>
                      <td className="py-2.5 px-4 font-medium">
                        <span
                          className={
                            status === 'Matched'
                              ? 'text-emerald-700'
                              : status === 'Shortage'
                              ? 'text-red-600'
                              : 'text-amber-600'
                          }
                        >
                          {status}
                        </span>
                      </td>
                      <td className="no-print py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openConfirmModal(s)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800"
                        >
                          <ClipboardCheck className="w-3.5 h-3.5" />
                          Record
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recorded Physical Counts Log */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Recorded Counts for {formatDisplayDate(date, dateFormat)} ({dateCounts.length})
        </h3>
        {dateCounts.length === 0 ? (
          <p className="text-xs text-slate-500">No physical counts logged for this date yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 px-3 text-right">System</th>
                  <th className="py-2 px-3 text-right">Physical</th>
                  <th className="py-2 px-3 text-right">Difference</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Applied</th>
                  <th className="py-2 pl-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dateCounts.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2 pr-3 font-medium text-slate-900">
                      {productsMap.get(c.productId)?.name || c.productId}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num">
                      {c.systemQuantity} {c.unit}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num">
                      {c.physicalQuantity} {c.unit}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num font-semibold">
                      {c.difference > 0 ? `+${c.difference}` : c.difference}
                    </td>
                    <td className="py-2 px-3">{c.status}</td>
                    <td className="py-2 px-3">{c.applied ? 'Yes' : 'No'}</td>
                    <td className="py-2 pl-3 text-slate-600">{c.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Confirmation Modal */}
      {confirmItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Confirm Physical Count</h3>
              <button type="button" onClick={() => setConfirmItem(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleConfirmSubmit} className="p-5 space-y-4">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 space-y-1 text-xs">
                <p className="font-semibold text-slate-900 text-sm">
                  {confirmItem.snap.product.name}
                </p>
                <p>
                  System Quantity: <strong className="font-mono-num">{confirmItem.snap.closingStock} {confirmItem.snap.product.unit}</strong>
                </p>
                <p>
                  Physical Quantity: <strong className="font-mono-num">{confirmItem.physicalQty} {confirmItem.snap.product.unit}</strong>
                </p>
                <p>
                  Difference:{' '}
                  <strong className="font-mono-num">
                    {confirmItem.difference > 0 ? `+${confirmItem.difference}` : confirmItem.difference} {confirmItem.snap.product.unit} ({confirmItem.status})
                  </strong>
                </p>
              </div>

              {confirmItem.difference !== 0 && (
                <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyAdjustment}
                    onChange={(e) => setApplyAdjustment(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300"
                  />
                  <span>
                    Apply stock adjustment immediately to synchronize system balance with physical quantity
                  </span>
                </label>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Verification Note / Reason
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.NOTE_MAX}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Optional count note or discrepancy reason"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmItem(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  {submitting ? 'Saving...' : 'Confirm & Save'}
                </button>
              </div>
            </form>
          </div>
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
