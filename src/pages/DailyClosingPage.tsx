import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarCheck2,
  CheckCircle2,
  Download,
  Lock,
  Printer,
  RotateCcw,
  X,
} from 'lucide-react';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { FIELD_LIMITS, type ProductDailySnapshot } from '../types/inventory';
import { addDays, formatDisplayDate, getTodayDateStr } from '../utils/dates';
import { exportStockReportExcel } from '../utils/excel';
import { computeProductSnapshotForDate, getActiveTransactions, groupTotalsByUnit } from '../utils/ledger';

export const DailyClosingPage: React.FC = () => {
  const { settings, profile } = useAuth();
  const {
    products,
    dailyIndex,
    transactions,
    physicalCounts,
    closingReports,
    finalizeDailyClosing,
    applyHistoricalCorrection,
  } = useInventory();

  const today = getTodayDateStr();
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const [selectedDate, setSelectedDate] = useState(today);
  const [closingNote, setClosingNote] = useState('');
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const [closingBusy, setClosingBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Authorized Correction Modal
  const [correctionTarget, setCorrectionTarget] = useState<ProductDailySnapshot | null>(null);
  const [correctionQty, setCorrectionQty] = useState(0);
  const [correctionReason, setCorrectionReason] = useState('');
  const [correctingBusy, setCorrectingBusy] = useState(false);

  const report = useMemo(
    () => closingReports.find((r) => r.date === selectedDate),
    [closingReports, selectedDate]
  );

  const activeProducts = useMemo(
    () => products.filter((p) => p.createdDate <= selectedDate),
    [products, selectedDate]
  );

  const snapshots = useMemo(
    () => activeProducts.map((p) => computeProductSnapshotForDate(p, selectedDate, dailyIndex)),
    [activeProducts, selectedDate, dailyIndex]
  );

  const dayTransactions = useMemo(
    () => getActiveTransactions(transactions).filter((t) => t.date === selectedDate),
    [transactions, selectedDate]
  );

  const dayCounts = useMemo(
    () => physicalCounts.filter((c) => c.date === selectedDate),
    [physicalCounts, selectedDate]
  );

  const dayDifferences = useMemo(
    () => dayCounts.filter((c) => c.difference !== 0),
    [dayCounts]
  );

  const unitTotals = useMemo(() => groupTotalsByUnit(snapshots), [snapshots]);

  const negativeBalances = useMemo(
    () => snapshots.filter((s) => s.closingStock < 0),
    [snapshots]
  );

  const productsMap = useMemo(() => {
    const m = new Map<string, (typeof products)[number]>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const handleConfirmClose = async () => {
    setErrorMsg(null);
    setClosingBusy(true);
    try {
      await finalizeDailyClosing(selectedDate, closingNote);
      setConfirmCloseOpen(false);
      setClosingNote('');
      setFeedback(
        `Day ${formatDisplayDate(selectedDate, dateFormat)} closed and locked. Closing balances automatically carried into ${formatDisplayDate(addDays(selectedDate, 1), dateFormat)} opening.`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to close day');
    } finally {
      setClosingBusy(false);
    }
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTarget || !correctionReason.trim()) return;
    setErrorMsg(null);
    setCorrectingBusy(true);
    try {
      await applyHistoricalCorrection({
        date: selectedDate,
        productId: correctionTarget.product.id,
        newQuantityForDay: correctionQty,
        mode: 'SET_CLOSING',
        reason: correctionReason,
      });
      setFeedback(
        `Authorized correction applied to "${correctionTarget.product.name}" on ${formatDisplayDate(selectedDate, dateFormat)}. Subsequent opening and closing balances recalculated.`
      );
      setCorrectionTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Correction failed');
    } finally {
      setCorrectingBusy(false);
    }
  };

  const handleExport = async () => {
    await exportStockReportExcel({
      businessName,
      reportTitle: 'Daily Closing Report',
      dateLabel: `Closing Date: ${formatDisplayDate(selectedDate, dateFormat)}`,
      filename: `Daily_Closing_${selectedDate}.xlsx`,
      rows: snapshots,
      transactions: dayTransactions,
      physicalCounts: dayCounts,
      productsMap,
    });
  };

  return (
    <div className="space-y-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle="Daily Stock Closing Report"
        dateRangeLabel={`Closing Date: ${formatDisplayDate(selectedDate, dateFormat)}`}
        subtitle={report ? `Status: ${report.status}` : 'Status: Pending Closing'}
      />

      {/* Header & Controls */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <span>Closing Date:</span>
              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
              />
            </label>
            <span
              className={`text-xs font-semibold ${
                report?.status === 'CLOSED'
                  ? 'text-emerald-700'
                  : report?.status === 'REOPENED_CORRECTED'
                  ? 'text-amber-700'
                  : 'text-slate-600'
              }`}
            >
              {report?.status === 'CLOSED'
                ? 'Locked · Day Closed'
                : report?.status === 'REOPENED_CORRECTED'
                ? 'Closed with Authorized Correction'
                : 'Open · Not Yet Closed'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={snapshots.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Closing
            </button>
            {report?.status !== 'CLOSED' && (
              <button
                type="button"
                disabled={activeProducts.length === 0 || negativeBalances.length > 0}
                onClick={() => setConfirmCloseOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                <CalendarCheck2 className="w-4 h-4" />
                Finalize Daily Closing
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {feedback}
            </span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {errorMsg}
          </div>
        )}
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Closing Date</div>
          <div className="mt-1 sm:mt-1.5 text-sm sm:text-lg font-bold font-mono-num text-slate-900">
            {formatDisplayDate(selectedDate, dateFormat)}
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1">
            Next opening: {formatDisplayDate(addDays(selectedDate, 1), dateFormat)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Total Products &amp; Entries</div>
          <div className="mt-1 sm:mt-1.5 text-xl sm:text-2xl font-bold font-mono-num text-slate-900">
            {activeProducts.length}
          </div>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-1">
            {dayTransactions.length} stock movements on this day
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Total Stock In / Out</div>
          <div className="mt-1 sm:mt-1.5 text-xs font-mono-num space-y-1">
            {unitTotals.length === 0 ? (
              <span className="text-slate-500">No units</span>
            ) : (
              unitTotals.map((u) => (
                <div key={u.unit} className="flex justify-between">
                  <span className="font-semibold text-slate-700">{u.unit}:</span>
                  <span>
                    <strong className="text-emerald-700">+{u.stockIn}</strong> /{' '}
                    <strong className="text-red-700">-{u.stockOut}</strong>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="text-xs font-medium text-slate-500">Opening → Closing by Unit</div>
          <div className="mt-1 sm:mt-1.5 text-xs font-mono-num space-y-1">
            {unitTotals.length === 0 ? (
              <span className="text-slate-500">No units</span>
            ) : (
              unitTotals.map((u) => (
                <div key={u.unit} className="flex justify-between">
                  <span className="font-semibold text-slate-700">{u.unit}:</span>
                  <span>
                    {u.openingStock} → <strong className="text-slate-900">{u.closingStock}</strong>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Closing Balance by Product */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900">
            Product-Wise Closing Register
          </h3>
          {report && (
            <span className="text-xs text-slate-500 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5" />
              Closed register allows authorized corrections via Action
            </span>
          )}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 bg-white">
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4 text-right">Opening</th>
                <th className="py-3 px-4 text-right">Stock In</th>
                <th className="py-3 px-4 text-right">Stock Out</th>
                <th className="py-3 px-4 text-right">Adjustments</th>
                <th className="py-3 px-4 text-right">Closing</th>
                <th className="no-print py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {snapshots.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No active products found for {formatDisplayDate(selectedDate, dateFormat)}.
                  </td>
                </tr>
              ) : (
                snapshots.map((s) => (
                  <tr key={s.product.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-semibold text-slate-900">{s.product.name}</td>
                    <td className="py-2.5 px-4 text-slate-600">{s.product.company}</td>
                    <td className="py-2.5 px-4 font-mono-num">{s.product.unit}</td>
                    <td className="py-2.5 px-4 text-right font-mono-num">{s.openingStock}</td>
                    <td className="py-2.5 px-4 text-right font-mono-num text-emerald-700">
                      {s.stockIn}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num text-red-700">
                      {s.stockOut}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num text-amber-700">
                      {s.adjustmentNet > 0 ? `+${s.adjustmentNet}` : s.adjustmentNet}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono-num font-bold text-slate-900">
                      {s.closingStock}
                    </td>
                    <td className="no-print py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setCorrectionTarget(s);
                          setCorrectionQty(s.closingStock);
                          setCorrectionReason('');
                          setErrorMsg(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Correct
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Compact Closing Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {snapshots.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No active products found for {formatDisplayDate(selectedDate, dateFormat)}.
            </div>
          ) : (
            snapshots.map((s) => (
              <div key={s.product.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{s.product.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {s.product.company} · {s.product.unit}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCorrectionTarget(s);
                      setCorrectionQty(s.closingStock);
                      setCorrectionReason('');
                      setErrorMsg(null);
                    }}
                    className="no-print inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Correct
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-2 bg-slate-50 rounded-lg p-2 text-center font-mono-num text-[11px]">
                  <div>
                    <div className="text-slate-400">Open</div>
                    <div className="font-semibold text-slate-800">{s.openingStock}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">In</div>
                    <div className="font-semibold text-emerald-700">+{s.stockIn}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Out</div>
                    <div className="font-semibold text-red-700">−{s.stockOut}</div>
                  </div>
                  <div>
                    <div className="text-slate-400">Close</div>
                    <div className="font-bold text-slate-900">{s.closingStock}</div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Difference Report */}
      {dayDifferences.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Physical Difference Report ({dayDifferences.length})</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 px-3 text-right">System</th>
                  <th className="py-2 px-3 text-right">Physical</th>
                  <th className="py-2 px-3 text-right">Difference</th>
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 pl-3">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dayDifferences.map((d) => (
                  <tr key={d.id}>
                    <td className="py-2 pr-3 font-medium">
                      {productsMap.get(d.productId)?.name || d.productId}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num">
                      {d.systemQuantity} {d.unit}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num">
                      {d.physicalQuantity} {d.unit}
                    </td>
                    <td className="py-2 px-3 text-right font-mono-num font-semibold">
                      {d.difference > 0 ? `+${d.difference}` : d.difference}
                    </td>
                    <td className="py-2 px-3">{d.status}</td>
                    <td className="py-2 pl-3 text-slate-600">{d.reason || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Confirm Daily Closing Modal */}
      {confirmCloseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Confirm Daily Closing</h3>
              <button type="button" onClick={() => setConfirmCloseOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
                <p>
                  Closing Date: <strong>{formatDisplayDate(selectedDate, dateFormat)}</strong>
                </p>
                <p>
                  Products Locked: <strong className="font-mono-num">{activeProducts.length}</strong>
                </p>
                <p>
                  Movements Recorded:{' '}
                  <strong className="font-mono-num">{dayTransactions.length}</strong> entries
                </p>
                <p className="text-slate-600 pt-1">
                  Closing (Opening + In − Out) will lock for {formatDisplayDate(selectedDate, dateFormat)} and carry forward automatically into{' '}
                  {formatDisplayDate(addDays(selectedDate, 1), dateFormat)} Opening.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Closing Note (Optional)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.NOTE_MAX}
                  value={closingNote}
                  onChange={(e) => setClosingNote(e.target.value)}
                  placeholder="Shift sign-off or remarks"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmCloseOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={closingBusy}
                  onClick={handleConfirmClose}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  {closingBusy ? 'Closing Day...' : 'Lock & Close Day'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Authorized Correction Modal */}
      {correctionTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Authorized Historical Correction
              </h3>
              <button type="button" onClick={() => setCorrectionTarget(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSubmitCorrection} className="p-5 space-y-4">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                Adjusting <strong>{correctionTarget.product.name}</strong> on{' '}
                <strong>{formatDisplayDate(selectedDate, dateFormat)}</strong> will recalculate all
                subsequent opening &amp; closing balances and record an immutable audit trail.
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  New Closing Quantity ({correctionTarget.product.unit})
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={correctionQty}
                  onChange={(e) => setCorrectionQty(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Correction Reason *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.NOTE_MAX}
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  placeholder="Enter reason for audit log"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCorrectionTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={correctingBusy}
                  className="px-4 py-2 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40"
                >
                  {correctingBusy ? 'Recalculating...' : 'Confirm Correction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
