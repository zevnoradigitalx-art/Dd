import React, { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import {
  enumerateDates,
  formatDisplayDate,
  getMonthRange,
  getStartOfWeekStr,
  getTodayDateStr,
  getYearRange,
  MONTH_NAMES,
} from '../utils/dates';
import { exportStockReportExcel, exportTransactionListExcel } from '../utils/excel';
import {
  computePeriodProductSummaries,
  computeProductSnapshotForDate,
  getActiveTransactions,
  groupTotalsByUnit,
} from '../utils/ledger';

type ReportTab = 'daily' | 'monthly' | 'yearly' | 'custom';

export const ReportsPage: React.FC = () => {
  const { settings, profile } = useAuth();
  const { products, dailyStocks, dailyIndex, transactions, physicalCounts } = useInventory();

  const today = getTodayDateStr();
  const currentYear = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7)) - 1;
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const [tab, setTab] = useState<ReportTab>('daily');
  const [dailyDate, setDailyDate] = useState(today);
  const [monthIdx, setMonthIdx] = useState(currentMonth);
  const [monthYear, setMonthYear] = useState(currentYear);
  const [yearVal, setYearVal] = useState(currentYear);

  // Custom report filters
  const [fromDate, setFromDate] = useState(getStartOfWeekStr(today));
  const [toDate, setToDate] = useState(today);
  const [productFilter, setProductFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [unitFilter, setUnitFilter] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState('');

  const { startDate, endDate, titleLabel, dateLabel } = useMemo(() => {
    if (tab === 'daily') {
      return {
        startDate: dailyDate,
        endDate: dailyDate,
        titleLabel: 'Daily Stock Report',
        dateLabel: formatDisplayDate(dailyDate, dateFormat),
      };
    }
    if (tab === 'monthly') {
      const r = getMonthRange(monthYear, monthIdx);
      return {
        startDate: r.start,
        endDate: r.end,
        titleLabel: 'Monthly Stock Report',
        dateLabel: `${MONTH_NAMES[monthIdx]} ${monthYear}`,
      };
    }
    if (tab === 'yearly') {
      const r = getYearRange(yearVal);
      return {
        startDate: r.start,
        endDate: r.end,
        titleLabel: 'Yearly Stock Report',
        dateLabel: `Year ${yearVal}`,
      };
    }
    const s = fromDate <= toDate ? fromDate : toDate;
    const e = fromDate <= toDate ? toDate : fromDate;
    return {
      startDate: s,
      endDate: e,
      titleLabel: 'Custom Inventory Report',
      dateLabel: `${formatDisplayDate(s, dateFormat)} – ${formatDisplayDate(e, dateFormat)}`,
    };
  }, [tab, dailyDate, monthIdx, monthYear, yearVal, fromDate, toDate, dateFormat]);

  const productsMap = useMemo(() => {
    const m = new Map<string, (typeof products)[number]>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (tab === 'custom') {
        if (productFilter && p.id !== productFilter) return false;
        if (categoryFilter && p.category !== categoryFilter) return false;
        if (companyFilter && p.company !== companyFilter) return false;
        if (unitFilter && p.unit !== unitFilter) return false;
      }
      return true;
    });
  }, [products, tab, productFilter, categoryFilter, companyFilter, unitFilter]);

  const summaries = useMemo(() => {
    if (tab === 'daily') {
      return filteredProducts.map((p) => computeProductSnapshotForDate(p, dailyDate, dailyIndex));
    }
    return computePeriodProductSummaries(filteredProducts, dailyIndex, startDate, endDate);
  }, [tab, filteredProducts, dailyDate, dailyIndex, startDate, endDate]);

  const unitTotals = useMemo(() => groupTotalsByUnit(summaries), [summaries]);

  const activeTx = useMemo(() => getActiveTransactions(transactions), [transactions]);

  const periodTx = useMemo(() => {
    return activeTx.filter((t) => {
      if (t.date < startDate || t.date > endDate) return false;
      if (tab === 'custom') {
        if (productFilter && t.productId !== productFilter) return false;
        if (txTypeFilter && t.type !== txTypeFilter) return false;
        const p = productsMap.get(t.productId);
        if (categoryFilter && p?.category !== categoryFilter) return false;
        if (companyFilter && p?.company !== companyFilter) return false;
        if (unitFilter && t.unit !== unitFilter) return false;
      }
      return true;
    });
  }, [activeTx, startDate, endDate, tab, productFilter, txTypeFilter, categoryFilter, companyFilter, unitFilter, productsMap]);

  const periodPhysicalCounts = useMemo(
    () => physicalCounts.filter((c) => c.date >= startDate && c.date <= endDate),
    [physicalCounts, startDate, endDate]
  );

  // Daily breakdown for Monthly Report
  const monthlyDailyBreakdown = useMemo(() => {
    if (tab !== 'monthly') return [];
    const days = enumerateDates(startDate, endDate, 31);
    return days.map((d) => {
      const recs = dailyStocks.filter((ds) => ds.date === d);
      const stockIn = recs.reduce((s, r) => s + r.stockIn, 0);
      const stockOut = recs.reduce((s, r) => s + r.stockOut, 0);
      return { date: d, stockIn, stockOut, activeCount: recs.length };
    });
  }, [tab, startDate, endDate, dailyStocks]);

  // Monthly breakdown for Yearly Report
  const yearlyMonthlyBreakdown = useMemo(() => {
    if (tab !== 'yearly') return [];
    return MONTH_NAMES.map((mName, idx) => {
      const prefix = `${yearVal}-${String(idx + 1).padStart(2, '0')}`;
      const recs = dailyStocks.filter((ds) => ds.date.startsWith(prefix));
      const stockIn = recs.reduce((s, r) => s + r.stockIn, 0);
      const stockOut = recs.reduce((s, r) => s + r.stockOut, 0);
      return { month: mName, stockIn, stockOut };
    });
  }, [tab, yearVal, dailyStocks]);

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
  const yearChoices = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);

  const handleExportMain = async () => {
    await exportStockReportExcel({
      businessName,
      reportTitle: titleLabel,
      dateLabel,
      filename: `${titleLabel.replace(/\s+/g, '_')}_${startDate}_to_${endDate}.xlsx`,
      rows: summaries,
      transactions: periodTx,
      physicalCounts: periodPhysicalCounts,
      productsMap,
    });
  };

  const handleExportType = async (type: 'IN' | 'OUT') => {
    await exportTransactionListExcel({
      businessName,
      reportTitle: type === 'IN' ? 'Stock In Report' : 'Stock Out Report',
      dateLabel,
      filename: `Stock_${type}_Report_${startDate}_to_${endDate}.xlsx`,
      transactions: periodTx.filter((t) => t.type === type),
      productsMap,
    });
  };

  return (
    <div className="space-y-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle={titleLabel}
        dateRangeLabel={dateLabel}
      />

      {/* Tabs & Export Controls */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                ['daily', 'Daily Report'],
                ['monthly', 'Monthly Report'],
                ['yearly', 'Yearly Report'],
                ['custom', 'Custom Report'],
              ] as Array<[ReportTab, string]>
            ).map(([t, label]) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                  tab === t ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportMain}
              disabled={summaries.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Export {tab.charAt(0).toUpperCase() + tab.slice(1)} Excel
            </button>
            <button
              type="button"
              onClick={() => handleExportType('IN')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Stock In Excel
            </button>
            <button
              type="button"
              onClick={() => handleExportType('OUT')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Download className="w-3.5 h-3.5" />
              Stock Out Excel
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

        {/* Dynamic Filter Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {tab === 'daily' && (
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
              <span>Select Date:</span>
              <input
                type="date"
                value={dailyDate}
                max={today}
                onChange={(e) => setDailyDate(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num"
              />
            </label>
          )}

          {tab === 'monthly' && (
            <>
              <select
                value={monthIdx}
                onChange={(e) => setMonthIdx(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={monthYear}
                onChange={(e) => setMonthYear(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white"
              >
                {yearChoices.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </>
          )}

          {tab === 'yearly' && (
            <select
              value={yearVal}
              onChange={(e) => setYearVal(Number(e.target.value))}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white"
            >
              {yearChoices.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          )}

          {tab === 'custom' && (
            <div className="w-full grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 font-mono-num"
              />
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 font-mono-num"
              />
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="">All Products</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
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
                onChange={(e) => setCompanyFilter(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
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
                onChange={(e) => setUnitFilter(e.target.value)}
                className="w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="">All Units</option>
                {units.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
              <select
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                className="w-full min-w-0 col-span-2 sm:col-span-1 px-2.5 py-2 rounded-lg border border-slate-300 bg-white"
              >
                <option value="">All Movement Types</option>
                <option value="IN">Stock In</option>
                <option value="OUT">Stock Out</option>
                <option value="ADJUSTMENT">Adjustment</option>
              </select>
            </div>
          )}
        </div>
      </section>

      {/* Unit-Isolated Grand Totals */}
      <section className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
        <h3 className="text-xs font-semibold text-slate-700 mb-3">
          {titleLabel} — Totals Grouped by Unit ({dateLabel})
        </h3>
        {unitTotals.length === 0 ? (
          <p className="text-xs text-slate-500">No unit data available for this selection.</p>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4">Unit</th>
                    <th className="py-2 px-3 text-right">Products</th>
                    <th className="py-2 px-3 text-right">Opening</th>
                    <th className="py-2 px-3 text-right">Total Stock In</th>
                    <th className="py-2 px-3 text-right">Total Stock Out</th>
                    <th className="py-2 pl-3 text-right">Closing</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono-num">
                  {unitTotals.map((u) => (
                    <tr key={u.unit}>
                      <td className="py-2 pr-4 font-semibold text-slate-900">{u.unit}</td>
                      <td className="py-2 px-3 text-right">{u.productCount}</td>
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
          </>
        )}
      </section>

      {/* Product-wise Report Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50">
          <h3 className="text-xs font-semibold text-slate-800">
            Product-Wise Movement &amp; Closing ({summaries.length} products)
          </h3>
        </div>
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 bg-white">
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Company</th>
                <th className="py-2.5 px-4">Unit</th>
                <th className="py-2.5 px-4 text-right">Opening</th>
                <th className="py-2.5 px-4 text-right">Stock In</th>
                <th className="py-2.5 px-4 text-right">Stock Out</th>
                <th className="py-2.5 px-4 text-right">Adj</th>
                <th className="py-2.5 px-4 text-right">Closing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaries.map((s) => (
                <tr key={s.product.id}>
                  <td className="py-2 px-4 font-semibold text-slate-900">{s.product.name}</td>
                  <td className="py-2 px-4 text-slate-600">{s.product.category}</td>
                  <td className="py-2 px-4 text-slate-600">{s.product.company}</td>
                  <td className="py-2 px-4 font-mono-num">{s.product.unit}</td>
                  <td className="py-2 px-4 text-right font-mono-num">{s.openingStock}</td>
                  <td className="py-2 px-4 text-right font-mono-num text-emerald-700">{s.stockIn}</td>
                  <td className="py-2 px-4 text-right font-mono-num text-red-700">{s.stockOut}</td>
                  <td className="py-2 px-4 text-right font-mono-num">{s.adjustmentNet}</td>
                  <td className="py-2 px-4 text-right font-mono-num font-bold text-slate-900">
                    {s.closingStock}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Compact Report Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {summaries.map((s) => (
            <div key={s.product.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{s.product.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {s.product.company} · {s.product.category} · {s.product.unit}
                  </p>
                </div>
                <span className="font-mono-num text-xs font-bold text-slate-900 whitespace-nowrap">
                  Close: {s.closingStock}
                </span>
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
                  <div className="text-slate-400">Adj</div>
                  <div className="font-semibold text-slate-700">{s.adjustmentNet}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Monthly Daily Breakdown or Yearly Monthly Breakdown */}
      {tab === 'monthly' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="text-xs font-semibold text-slate-800">
              Daily Breakdown — {MONTH_NAMES[monthIdx]} {monthYear}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 px-4">Date</th>
                  <th className="py-2 px-4 text-right">Stock In Total</th>
                  <th className="py-2 px-4 text-right">Stock Out Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-num">
                {monthlyDailyBreakdown.map((d) => (
                  <tr key={d.date}>
                    <td className="py-2 px-4">{formatDisplayDate(d.date, dateFormat)}</td>
                    <td className="py-2 px-4 text-right text-emerald-700">{d.stockIn}</td>
                    <td className="py-2 px-4 text-right text-red-700">{d.stockOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'yearly' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-200 bg-slate-50">
            <h3 className="text-xs font-semibold text-slate-800">
              Monthly Summary — {yearVal}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="py-2 px-4">Month</th>
                  <th className="py-2 px-4 text-right">Stock In</th>
                  <th className="py-2 px-4 text-right">Stock Out</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono-num">
                {yearlyMonthlyBreakdown.map((m) => (
                  <tr key={m.month}>
                    <td className="py-2 px-4 font-sans font-medium">{m.month}</td>
                    <td className="py-2 px-4 text-right text-emerald-700">{m.stockIn}</td>
                    <td className="py-2 px-4 text-right text-red-700">{m.stockOut}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
