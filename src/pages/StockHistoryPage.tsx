import React, { useMemo, useState } from 'react';
import { Download, Printer, RotateCcw, Search, X } from 'lucide-react';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { FIELD_LIMITS, type StockTransaction } from '../types/inventory';
import { formatDisplayDate, getStartOfWeekStr, getTodayDateStr } from '../utils/dates';
import { exportTransactionListExcel } from '../utils/excel';

export const StockHistoryPage: React.FC = () => {
  const { user, settings, profile } = useAuth();
  const { products, transactions, auditLogs, applyHistoricalCorrection } = useInventory();

  const today = getTodayDateStr();
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const [tab, setTab] = useState<'movements' | 'audit'>('movements');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [startDate, setStartDate] = useState(getStartOfWeekStr(today));
  const [endDate, setEndDate] = useState(today);
  const [page, setPage] = useState(1);
  const pageSize = 40;

  // Reversal modal
  const [reverseTarget, setReverseTarget] = useState<StockTransaction | null>(null);
  const [reverseReason, setReverseReason] = useState('');
  const [reversing, setReversing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const productsMap = useMemo(() => {
    const m = new Map<string, (typeof products)[number]>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (startDate && tx.date < startDate) return false;
      if (endDate && tx.date > endDate) return false;
      if (typeFilter && tx.type !== typeFilter) return false;
      if (!q) return true;
      const prod = productsMap.get(tx.productId);
      return (
        (prod?.name.toLowerCase().includes(q) ?? false) ||
        (prod?.barcode?.toLowerCase().includes(q) ?? false) ||
        (tx.reference?.toLowerCase().includes(q) ?? false) ||
        (tx.note?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [transactions, startDate, endDate, typeFilter, search, productsMap]);

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (startDate && l.date < startDate) return false;
      if (endDate && l.date > endDate) return false;
      if (!q) return true;
      return (
        l.summary.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.entityType.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, startDate, endDate, search]);

  const activeList = tab === 'movements' ? filteredTransactions : filteredLogs;
  const totalPages = Math.max(1, Math.ceil(activeList.length / pageSize));
  const pagedTx = filteredTransactions.slice((page - 1) * pageSize, page * pageSize);
  const pagedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);

  const handleConfirmReverse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reverseTarget || !reverseReason.trim()) return;
    setErrorMsg(null);
    setReversing(true);
    try {
      await applyHistoricalCorrection({
        date: reverseTarget.date,
        productId: reverseTarget.productId,
        newQuantityForDay: 0,
        mode: 'REVERSE_TRANSACTION',
        transactionId: reverseTarget.id,
        reason: reverseReason,
      });
      setFeedback(
        `Transaction ${reverseTarget.reference || reverseTarget.id} reversed and subsequent daily balances recalculated.`
      );
      setReverseTarget(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reverse transaction');
    } finally {
      setReversing(false);
    }
  };

  const handleExport = async () => {
    await exportTransactionListExcel({
      businessName,
      reportTitle: 'Stock History & Movement Ledger',
      dateLabel: `${formatDisplayDate(startDate, dateFormat)} – ${formatDisplayDate(endDate, dateFormat)}`,
      filename: `Stock_History_${startDate}_to_${endDate}.xlsx`,
      transactions: filteredTransactions,
      productsMap,
    });
  };

  return (
    <div className="space-y-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle="Stock History & Audit Ledger"
        dateRangeLabel={`${formatDisplayDate(startDate, dateFormat)} – ${formatDisplayDate(endDate, dateFormat)}`}
      />

      {/* Filter Bar */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setTab('movements');
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                tab === 'movements' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Stock Movements ({filteredTransactions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('audit');
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                tab === 'audit' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              Audit Log ({filteredLogs.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={filteredTransactions.length === 0}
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
              Print History
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search product, reference, or note..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
            />
          </div>

          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
          />

          {tab === 'movements' && (
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
            >
              <option value="">All Types</option>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
              <option value="ADJUSTMENT">Adjustment</option>
            </select>
          )}
        </div>

        {feedback && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {tab === 'movements' ? (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <th className="py-3 px-3">Date &amp; Time</th>
                    <th className="py-3 px-3">Product</th>
                    <th className="py-3 px-3">Type</th>
                    <th className="py-3 px-3 text-right">Qty</th>
                    <th className="py-3 px-3">Unit</th>
                    <th className="py-3 px-3 text-right">Prev Bal</th>
                    <th className="py-3 px-3 text-right">New Bal</th>
                    <th className="py-3 px-3">User / Ref</th>
                    <th className="no-print py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedTx.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-slate-500">
                        No stock movements found for this range.
                      </td>
                    </tr>
                  ) : (
                    pagedTx.map((tx) => {
                      const prod = productsMap.get(tx.productId);
                      return (
                        <tr
                          key={tx.id}
                          className={tx.isReversed ? 'opacity-55 bg-slate-50 line-through' : 'hover:bg-slate-50/70'}
                        >
                          <td className="py-2.5 px-3 font-mono-num whitespace-nowrap">
                            {formatDisplayDate(tx.date, dateFormat)} · {tx.time}
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-900">
                            {prod?.name || tx.productId}
                          </td>
                          <td className="py-2.5 px-3 font-semibold">
                            <span
                              className={
                                tx.type === 'IN'
                                  ? 'text-emerald-700'
                                  : tx.type === 'OUT'
                                  ? 'text-red-700'
                                  : 'text-amber-700'
                              }
                            >
                              {tx.type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono-num font-semibold">
                            {tx.quantity}
                          </td>
                          <td className="py-2.5 px-3 font-mono-num">{tx.unit}</td>
                          <td className="py-2.5 px-3 text-right font-mono-num text-slate-500">
                            {tx.previousBalance}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900">
                            {tx.newBalance}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate">
                            {user?.displayName || 'Owner'} · {tx.reference || tx.id.slice(0, 8)}
                            {tx.note ? ` · ${tx.note}` : ''}
                          </td>
                          <td className="no-print py-2.5 px-3 text-right">
                            {!tx.isReversed && (tx.type === 'IN' || tx.type === 'OUT') ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setReverseTarget(tx);
                                  setReverseReason('');
                                  setErrorMsg(null);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100"
                              >
                                <RotateCcw className="w-3 h-3" />
                                Reverse
                              </button>
                            ) : tx.isReversed ? (
                              <span className="text-[11px] text-slate-400">Reversed</span>
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Movements Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {pagedTx.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No stock movements found for this range.
                </div>
              ) : (
                pagedTx.map((tx) => {
                  const prod = productsMap.get(tx.productId);
                  return (
                    <div
                      key={tx.id}
                      className={`p-3.5 space-y-1.5 ${tx.isReversed ? 'opacity-55 bg-slate-50 line-through' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {prod?.name || tx.productId}
                          </p>
                          <p className="text-[11px] text-slate-500 font-mono-num">
                            {formatDisplayDate(tx.date, dateFormat)} · {tx.time}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-mono-num font-bold whitespace-nowrap ${
                            tx.type === 'IN'
                              ? 'text-emerald-700'
                              : tx.type === 'OUT'
                              ? 'text-red-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {tx.type} {tx.quantity} {tx.unit}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                        <span className="font-mono-num text-slate-600">
                          Bal: {tx.previousBalance} → <strong className="text-slate-900">{tx.newBalance}</strong>
                        </span>
                        {!tx.isReversed && (tx.type === 'IN' || tx.type === 'OUT') && (
                          <button
                            type="button"
                            onClick={() => {
                              setReverseTarget(tx);
                              setReverseReason('');
                              setErrorMsg(null);
                            }}
                            className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Reverse
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Entity</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Summary</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pagedLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-slate-500">
                        No audit logs found.
                      </td>
                    </tr>
                  ) : (
                    pagedLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 px-4 font-mono-num whitespace-nowrap">
                          {formatDisplayDate(l.date, dateFormat)}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-700">{l.entityType}</td>
                        <td className="py-2.5 px-4 font-mono-num text-slate-900">{l.action}</td>
                        <td className="py-2.5 px-4 text-slate-600">{l.summary}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Audit Log Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {pagedLogs.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">No audit logs found.</div>
              ) : (
                pagedLogs.map((l) => (
                  <div key={l.id} className="p-3.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num font-semibold text-slate-900">{l.action}</span>
                      <span className="font-mono-num text-[11px] text-slate-500">
                        {formatDisplayDate(l.date, dateFormat)}
                      </span>
                    </div>
                    <p className="text-slate-600">{l.summary}</p>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {totalPages > 1 && (
          <div className="no-print px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Reversal Confirmation Modal */}
      {reverseTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Confirm Reversible Correction
              </h3>
              <button type="button" onClick={() => setReverseTarget(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleConfirmReverse} className="p-5 space-y-4">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                This will mark transaction{' '}
                <strong>
                  {reverseTarget.type} {reverseTarget.quantity} {reverseTarget.unit}
                </strong>{' '}
                on <strong>{formatDisplayDate(reverseTarget.date, dateFormat)}</strong> as reversed,
                preserve the original entry, and recalculate all subsequent opening &amp; closing
                balances.
              </div>
              {errorMsg && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Reason for Reversal *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.NOTE_MAX}
                  value={reverseReason}
                  onChange={(e) => setReverseReason(e.target.value)}
                  placeholder="e.g. Wrong quantity entered on delivery challan"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReverseTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reversing}
                  className="px-4 py-2 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40"
                >
                  {reversing ? 'Reversing...' : 'Reverse & Recalculate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
