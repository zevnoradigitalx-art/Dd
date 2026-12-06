import React, { useMemo, useState } from 'react';
import {
  Download,
  History,
  MoreHorizontal,
  Printer,
  RotateCcw,
  ScanBarcode,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import type { AppRoute, ProductDailySnapshot } from '../types/inventory';
import { formatDisplayDate, getTodayDateStr } from '../utils/dates';
import { exportStockReportExcel } from '../utils/excel';
import { computeProductSnapshotForDate, groupTotalsByUnit } from '../utils/ledger';

interface StockOverviewPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const StockOverviewPage: React.FC<StockOverviewPageProps> = ({ onNavigate }) => {
  const { settings, profile } = useAuth();
  const {
    products,
    dailyIndex,
    transactions,
    closingReports,
    applyHistoricalCorrection,
    submitPhysicalCount,
  } = useInventory();

  const today = getTodayDateStr();
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const [selectedDate, setSelectedDate] = useState(today);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [companyFilter, setCompanyFilter] = useState<string>('');
  const [unitFilter, setUnitFilter] = useState<string>('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Modals
  const [detailSnap, setDetailSnap] = useState<ProductDailySnapshot | null>(null);
  const [adjustSnap, setAdjustSnap] = useState<ProductDailySnapshot | null>(null);
  const [adjustQty, setAdjustQty] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState('');
  const [correctionSnap, setCorrectionSnap] = useState<ProductDailySnapshot | null>(null);
  const [correctionQty, setCorrectionQty] = useState<number>(0);
  const [correctionReason, setCorrectionReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const pageSize = 30;

  const isDateClosed = useMemo(
    () => closingReports.some((r) => r.date === selectedDate && r.status === 'CLOSED'),
    [closingReports, selectedDate]
  );

  const snapshots = useMemo(() => {
    return products.map((p) => computeProductSnapshotForDate(p, selectedDate, dailyIndex));
  }, [products, selectedDate, dailyIndex]);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category))).sort(),
    [products]
  );
  const companies = useMemo(
    () => Array.from(new Set(products.map((p) => p.company))).sort(),
    [products]
  );
  const units = useMemo(
    () => Array.from(new Set(products.map((p) => p.unit))).sort(),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snapshots.filter((s) => {
      if (statusFilter && s.status !== statusFilter) return false;
      if (categoryFilter && s.product.category !== categoryFilter) return false;
      if (companyFilter && s.product.company !== companyFilter) return false;
      if (unitFilter && s.product.unit !== unitFilter) return false;
      if (!q) return true;
      return (
        s.product.name.toLowerCase().includes(q) ||
        (s.product.barcode && s.product.barcode.toLowerCase().includes(q)) ||
        s.product.company.toLowerCase().includes(q) ||
        s.product.category.toLowerCase().includes(q)
      );
    });
  }, [snapshots, search, statusFilter, categoryFilter, companyFilter, unitFilter]);

  const unitTotals = useMemo(() => groupTotalsByUnit(filtered), [filtered]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const productHistory = useMemo(() => {
    if (!detailSnap) return [];
    return transactions.filter((t) => t.productId === detailSnap.product.id).slice(0, 30);
  }, [detailSnap, transactions]);

  const handlePhysicalAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustSnap) return;
    setActionError(null);
    setSubmitting(true);
    try {
      await submitPhysicalCount({
        productId: adjustSnap.product.id,
        date: selectedDate,
        physicalQuantity: adjustQty,
        reason: adjustReason || 'Direct physical adjustment from Stock Overview',
        applyAdjustment: true,
      });
      setActionSuccess(
        `Applied physical adjustment for "${adjustSnap.product.name}" (${adjustQty} ${adjustSnap.product.unit}).`
      );
      setAdjustSnap(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Adjustment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleHistoricalCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionSnap) return;
    if (!correctionReason.trim()) {
      setActionError('Please enter a reason for this authorized historical correction.');
      return;
    }
    setActionError(null);
    setSubmitting(true);
    try {
      await applyHistoricalCorrection({
        date: selectedDate,
        productId: correctionSnap.product.id,
        newQuantityForDay: correctionQty,
        mode: 'SET_CLOSING',
        reason: correctionReason,
      });
      setActionSuccess(
        `Historical correction applied for "${correctionSnap.product.name}" on ${selectedDate}. Subsequent opening & closing balances recalculated.`
      );
      setCorrectionSnap(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Correction failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = async () => {
    await exportStockReportExcel({
      businessName,
      reportTitle: 'Complete Stock Register',
      dateLabel: formatDisplayDate(selectedDate, dateFormat),
      filename: `Stock_Register_${selectedDate}.xlsx`,
      rows: filtered,
    });
  };

  return (
    <div className="space-y-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle="Stock Overview Register"
        dateRangeLabel={`Register Date: ${formatDisplayDate(selectedDate, dateFormat)}`}
      />

      {/* Search, Date & Filter Bar */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <span>Register Date:</span>
              <input
                type="date"
                value={selectedDate}
                max={today}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num"
              />
            </label>
            <span className="text-xs font-medium text-slate-500">
              {isDateClosed ? 'Day Closed (Locked)' : 'Open Register'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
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
              Print Register
            </button>
          </div>
        </div>

        {/* Large Search Bar + Barcode Icon */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search register by product name, barcode, company, or category..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            aria-label="Scan barcode"
            title="Scan Barcode"
            className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ScanBarcode className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={companyFilter}
            onChange={(e) => {
              setCompanyFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="">All Companies</option>
            {companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={unitFilter}
            onChange={(e) => {
              setUnitFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
          >
            <option value="">All Units</option>
            {units.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        {actionSuccess && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between">
            <span>{actionSuccess}</span>
            <button type="button" onClick={() => setActionSuccess(null)}>
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Register Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {paged.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">No products in register.</p>
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white"
            >
              Manage Products
            </button>
          </div>
        ) : (
          <>
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-3">Barcode</th>
                    <th className="py-3 px-3">Product Name</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Company</th>
                    <th className="py-3 px-3">Unit</th>
                    <th className="py-3 px-3 text-right">Opening</th>
                    <th className="py-3 px-3 text-right">Stock In</th>
                    <th className="py-3 px-3 text-right">Stock Out</th>
                    <th className="py-3 px-3 text-right">Balance</th>
                    <th className="py-3 px-3 text-right">Min</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="no-print py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paged.map((s) => (
                    <tr key={s.product.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono-num text-slate-500">
                        {s.product.barcode || '—'}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {s.product.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{s.product.category}</td>
                      <td className="py-2.5 px-3 text-slate-600">{s.product.company}</td>
                      <td className="py-2.5 px-3 font-mono-num font-medium text-slate-700">
                        {s.product.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-slate-700">
                        {s.openingStock}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-emerald-700 font-medium">
                        {s.stockIn}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-red-700 font-medium">
                        {s.stockOut}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num font-bold text-slate-900">
                        {s.closingStock}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-slate-500">
                        {s.product.minStock}
                      </td>
                      <td className="py-2.5 px-3 font-medium">
                        <span
                          className={
                            s.status === 'Out of Stock'
                              ? 'text-red-600'
                              : s.status === 'Low Stock'
                              ? 'text-amber-600'
                              : 'text-emerald-700'
                          }
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="no-print py-2.5 px-3 text-right relative">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId((cur) => (cur === s.product.id ? null : s.product.id))
                          }
                          className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                          aria-label="Product actions"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {openMenuId === s.product.id && (
                          <>
                            <div
                              className="fixed inset-0 z-30"
                              onClick={() => setOpenMenuId(null)}
                            />
                            <div className="absolute right-3 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-40 py-1 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailSnap(s);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <History className="w-3.5 h-3.5" />
                                Product Details &amp; History
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setAdjustSnap(s);
                                  setAdjustQty(s.closingStock);
                                  setAdjustReason('');
                                  setActionError(null);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                              >
                                <SlidersHorizontal className="w-3.5 h-3.5" />
                                Fix / Adjust Stock
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setCorrectionSnap(s);
                                  setCorrectionQty(s.closingStock);
                                  setCorrectionReason('');
                                  setActionError(null);
                                  setOpenMenuId(null);
                                }}
                                className="w-full px-3.5 py-2 text-xs text-amber-700 hover:bg-amber-50 flex items-center gap-2"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Authorized Correction
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onNavigate('products');
                                }}
                                className="w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50"
                              >
                                Edit in Catalog
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile / Tablet Compact Register Cards */}
            <div className="lg:hidden divide-y divide-slate-100">
              {paged.map((s) => (
                <div key={s.product.id} className="p-4 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {s.product.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {s.product.company} · {s.product.category}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap ${
                        s.status === 'Out of Stock'
                          ? 'text-red-600'
                          : s.status === 'Low Stock'
                          ? 'text-amber-600'
                          : 'text-emerald-700'
                      }`}
                    >
                      {s.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2 bg-slate-50 rounded-lg p-2.5 text-center font-mono-num text-xs">
                    <div>
                      <div className="text-[10px] text-slate-500">Open</div>
                      <div className="font-semibold text-slate-800">{s.openingStock}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">In</div>
                      <div className="font-semibold text-emerald-700">{s.stockIn}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">Out</div>
                      <div className="font-semibold text-red-700">{s.stockOut}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500">Bal ({s.product.unit})</div>
                      <div className="font-bold text-slate-900">{s.closingStock}</div>
                    </div>
                  </div>

                  <div className="no-print flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailSnap(s)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                    >
                      History
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAdjustSnap(s);
                        setAdjustQty(s.closingStock);
                        setAdjustReason('');
                        setActionError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                    >
                      Adjust
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCorrectionSnap(s);
                        setCorrectionQty(s.closingStock);
                        setCorrectionReason('');
                        setActionError(null);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-medium text-amber-700"
                    >
                      Correct Day
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="no-print px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Page {page} of {totalPages} ({filtered.length} rows)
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
          </>
        )}
      </section>

      {/* Unit-Grouped Grand Totals */}
      {unitTotals.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <h3 className="text-xs font-semibold text-slate-700 mb-3">
            Register Totals Grouped by Unit (Units Never Mixed)
          </h3>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4">Unit</th>
                  <th className="py-2 px-3 text-right">Products</th>
                  <th className="py-2 px-3 text-right">Opening Total</th>
                  <th className="py-2 px-3 text-right">Stock In Total</th>
                  <th className="py-2 px-3 text-right">Stock Out Total</th>
                  <th className="py-2 pl-3 text-right">Closing Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-num">
                {unitTotals.map((u) => (
                  <tr key={u.unit}>
                    <td className="py-2 pr-4 font-semibold text-slate-900">{u.unit}</td>
                    <td className="py-2 px-3 text-right text-slate-600">{u.productCount}</td>
                    <td className="py-2 px-3 text-right">{u.openingStock}</td>
                    <td className="py-2 px-3 text-right text-emerald-700">{u.stockIn}</td>
                    <td className="py-2 px-3 text-right text-red-700">{u.stockOut}</td>
                    <td className="py-2 pl-3 text-right font-bold text-slate-900">{u.closingStock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unitTotals.map((u) => (
              <div key={u.unit} className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900">{u.unit} ({u.productCount} items)</span>
                  <span className="font-mono-num font-bold text-slate-900">Close: {u.closingStock}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center font-mono-num text-[11px] bg-white rounded-md p-1.5 border border-slate-100">
                  <div>
                    <span className="block text-[10px] text-slate-400">Open</span>
                    <span className="font-semibold">{u.openingStock}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">In</span>
                    <span className="font-semibold text-emerald-700">+{u.stockIn}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Out</span>
                    <span className="font-semibold text-red-700">−{u.stockOut}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Product Details & History Modal */}
      {detailSnap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{detailSnap.product.name}</h3>
                <p className="text-xs text-slate-500">
                  {detailSnap.product.company} · {detailSnap.product.category} · Barcode:{' '}
                  {detailSnap.product.barcode || 'None'}
                </p>
              </div>
              <button type="button" onClick={() => setDetailSnap(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-4 gap-3 text-center bg-slate-50 rounded-lg p-3 font-mono-num text-xs">
                <div>
                  <div className="text-slate-500">Opening</div>
                  <div className="text-base font-bold">{detailSnap.openingStock}</div>
                </div>
                <div>
                  <div className="text-slate-500">Stock In</div>
                  <div className="text-base font-bold text-emerald-700">{detailSnap.stockIn}</div>
                </div>
                <div>
                  <div className="text-slate-500">Stock Out</div>
                  <div className="text-base font-bold text-red-700">{detailSnap.stockOut}</div>
                </div>
                <div>
                  <div className="text-slate-500">Balance ({detailSnap.product.unit})</div>
                  <div className="text-base font-bold text-slate-900">{detailSnap.closingStock}</div>
                </div>
              </div>

              <h4 className="text-xs font-semibold text-slate-700">Recent Stock Movements</h4>
              <div className="max-h-64 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
                {productHistory.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">No transactions recorded yet.</p>
                ) : (
                  productHistory.map((tx) => (
                    <div key={tx.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-mono-num text-slate-700">
                          {formatDisplayDate(tx.date, dateFormat)} {tx.time}
                        </span>
                        <span className="text-slate-400 mx-1.5">·</span>
                        <span className="font-medium text-slate-900">{tx.type}</span>
                        {tx.note && <span className="text-slate-500 ml-2">({tx.note})</span>}
                      </div>
                      <span className="font-mono-num font-semibold text-slate-900">
                        {tx.quantity} {tx.unit} ({tx.previousBalance} → {tx.newBalance})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Physical Adjustment Modal */}
      {adjustSnap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Fix / Adjust Stock Balance</h3>
              <button type="button" onClick={() => setAdjustSnap(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handlePhysicalAdjustSubmit} className="p-5 space-y-4">
              <p className="text-xs text-slate-600">
                Product: <strong className="text-slate-900">{adjustSnap.product.name}</strong> · System
                Balance: <strong className="font-mono-num">{adjustSnap.closingStock} {adjustSnap.product.unit}</strong>
              </p>
              {actionError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {actionError}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Actual Physical Quantity ({adjustSnap.product.unit})
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={adjustQty}
                  onChange={(e) => setAdjustQty(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Adjustment Reason *
                </label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Damaged stock or shelf recount"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustSnap(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  {submitting ? 'Applying...' : 'Confirm Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Authorized Historical Correction Modal */}
      {correctionSnap && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Authorized Historical Correction
              </h3>
              <button type="button" onClick={() => setCorrectionSnap(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleHistoricalCorrectionSubmit} className="p-5 space-y-4">
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                Editing <strong>{formatDisplayDate(selectedDate, dateFormat)}</strong> for{' '}
                <strong>{correctionSnap.product.name}</strong> will automatically recalculate all
                subsequent daily opening &amp; closing balances while preserving the original audit log.
              </div>

              {actionError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {actionError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Corrected Closing Balance for {selectedDate} ({correctionSnap.product.unit})
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={correctionQty}
                  onChange={(e) => setCorrectionQty(Math.max(0, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num text-sm"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Previous recorded closing: {correctionSnap.closingStock} {correctionSnap.product.unit}
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Audit Reason (Required) *
                </label>
                <input
                  type="text"
                  required
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  placeholder="Explain why historical balance is being corrected"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCorrectionSnap(null)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40"
                >
                  {submitting ? 'Recalculating...' : 'Confirm & Recalculate'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={(code) => {
          setSearch(code);
          setPage(1);
        }}
      />
    </div>
  );
};
