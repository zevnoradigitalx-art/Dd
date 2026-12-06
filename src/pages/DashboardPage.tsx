import React, { useMemo, useState } from 'react';
import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Title,
  Tooltip,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Calendar,
  Download,
  Package,
  Printer,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { PrintHeader } from '../components/PrintHeader';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import type { AppRoute } from '../types/inventory';
import {
  enumerateDates,
  formatDisplayDate,
  getMonthRange,
  getStartOfWeekStr,
  getTodayDateStr,
  getYearRange,
  getYesterdayDateStr,
  MONTH_NAMES,
} from '../utils/dates';
import { exportStockReportExcel } from '../utils/excel';
import {
  computePeriodProductSummaries,
  getActiveTransactions,
  groupTotalsByUnit,
} from '../utils/ledger';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

type FilterMode =
  | 'today'
  | 'yesterday'
  | 'week'
  | 'month'
  | 'year'
  | 'date'
  | 'select-month'
  | 'select-year'
  | 'custom';

interface DashboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { settings, profile } = useAuth();
  const { products, dailyStocks, dailyIndex, transactions, closingReports, loading } =
    useInventory();

  const today = getTodayDateStr();
  const currentYear = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7)) - 1;

  const [filterMode, setFilterMode] = useState<FilterMode>('today');
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedMonthYear, setSelectedMonthYear] = useState(currentYear);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [customStart, setCustomStart] = useState(getStartOfWeekStr(today));
  const [customEnd, setCustomEnd] = useState(today);
  const [chartGranularity, setChartGranularity] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [exporting, setExporting] = useState(false);

  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';
  const businessName = settings?.businessName || profile?.businessName || 'Stock Master Pro';

  const { startDate, endDate, rangeLabel } = useMemo(() => {
    switch (filterMode) {
      case 'today':
        return { startDate: today, endDate: today, rangeLabel: `Today (${formatDisplayDate(today, dateFormat)})` };
      case 'yesterday': {
        const y = getYesterdayDateStr(today);
        return { startDate: y, endDate: y, rangeLabel: `Yesterday (${formatDisplayDate(y, dateFormat)})` };
      }
      case 'week': {
        const s = getStartOfWeekStr(today);
        return { startDate: s, endDate: today, rangeLabel: `This Week (${formatDisplayDate(s, dateFormat)} – ${formatDisplayDate(today, dateFormat)})` };
      }
      case 'month': {
        const r = getMonthRange(currentYear, currentMonth);
        return { startDate: r.start, endDate: r.end, rangeLabel: `${MONTH_NAMES[currentMonth]} ${currentYear}` };
      }
      case 'year': {
        const r = getYearRange(currentYear);
        return { startDate: r.start, endDate: r.end, rangeLabel: `Year ${currentYear}` };
      }
      case 'date':
        return { startDate: selectedDate, endDate: selectedDate, rangeLabel: formatDisplayDate(selectedDate, dateFormat) };
      case 'select-month': {
        const r = getMonthRange(selectedMonthYear, selectedMonth);
        return { startDate: r.start, endDate: r.end, rangeLabel: `${MONTH_NAMES[selectedMonth]} ${selectedMonthYear}` };
      }
      case 'select-year': {
        const r = getYearRange(selectedYear);
        return { startDate: r.start, endDate: r.end, rangeLabel: `Year ${selectedYear}` };
      }
      case 'custom': {
        const s = customStart <= customEnd ? customStart : customEnd;
        const e = customStart <= customEnd ? customEnd : customStart;
        return {
          startDate: s,
          endDate: e,
          rangeLabel: `${formatDisplayDate(s, dateFormat)} – ${formatDisplayDate(e, dateFormat)}`,
        };
      }
    }
  }, [
    filterMode,
    today,
    dateFormat,
    currentYear,
    currentMonth,
    selectedDate,
    selectedMonth,
    selectedMonthYear,
    selectedYear,
    customStart,
    customEnd,
  ]);

  const periodSummaries = useMemo(
    () => computePeriodProductSummaries(products, dailyIndex, startDate, endDate),
    [products, dailyIndex, startDate, endDate]
  );

  const unitTotals = useMemo(() => groupTotalsByUnit(periodSummaries), [periodSummaries]);

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.currentStock > 0 && p.currentStock <= p.minStock),
    [products]
  );

  const outOfStockProducts = useMemo(
    () => products.filter((p) => p.currentStock <= 0),
    [products]
  );

  const activeTx = useMemo(() => getActiveTransactions(transactions), [transactions]);

  const periodTransactions = useMemo(
    () => activeTx.filter((t) => t.date >= startDate && t.date <= endDate),
    [activeTx, startDate, endDate]
  );

  const productsMap = useMemo(() => {
    const m = new Map<string, (typeof products)[number]>();
    products.forEach((p) => m.set(p.id, p));
    return m;
  }, [products]);

  // Top & Slow moving products in selected period
  const { topMoving, slowMoving } = useMemo(() => {
    const ranked = [...periodSummaries]
      .map((s) => ({
        ...s,
        movementVolume: s.stockIn + s.stockOut,
      }))
      .sort((a, b) => b.stockOut - a.stockOut || b.movementVolume - a.movementVolume);

    return {
      topMoving: ranked.filter((r) => r.movementVolume > 0).slice(0, 5),
      slowMoving: [...ranked]
        .sort((a, b) => a.movementVolume - b.movementVolume)
        .slice(0, 5),
    };
  }, [periodSummaries]);

  // Chart data across selected granularity
  const chartData = useMemo(() => {
    if (chartGranularity === 'daily') {
      // Show up to last 14 days ending at endDate (or the custom range if <= 31 days)
      const diffDates = enumerateDates(startDate, endDate, 31);
      const labelsDates =
        diffDates.length > 1
          ? diffDates
          : enumerateDates(
              (() => {
                const d = new Date(endDate + 'T00:00:00');
                d.setDate(d.getDate() - 13);
                return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              })(),
              endDate,
              14
            );

      const inSeries = labelsDates.map((d) =>
        dailyStocks.filter((ds) => ds.date === d).reduce((sum, ds) => sum + ds.stockIn, 0)
      );
      const outSeries = labelsDates.map((d) =>
        dailyStocks.filter((ds) => ds.date === d).reduce((sum, ds) => sum + ds.stockOut, 0)
      );

      return {
        labels: labelsDates.map((d) => d.slice(5)),
        datasets: [
          {
            label: 'Stock In',
            data: inSeries,
            backgroundColor: '#2563EB',
            borderRadius: 4,
          },
          {
            label: 'Stock Out',
            data: outSeries,
            backgroundColor: '#0F172A',
            borderRadius: 4,
          },
        ],
      };
    }

    if (chartGranularity === 'weekly') {
      // Group last 8 weeks
      const weeks: Array<{ label: string; start: string; end: string }> = [];
      const base = new Date(endDate + 'T00:00:00');
      for (let w = 7; w >= 0; w--) {
        const wEnd = new Date(base);
        wEnd.setDate(wEnd.getDate() - w * 7);
        const wStart = new Date(wEnd);
        wStart.setDate(wStart.getDate() - 6);
        const fmt = (dt: Date) =>
          `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
        weeks.push({
          label: `${fmt(wStart).slice(5)}`,
          start: fmt(wStart),
          end: fmt(wEnd),
        });
      }
      return {
        labels: weeks.map((w) => `Wk ${w.label}`),
        datasets: [
          {
            label: 'Stock In',
            data: weeks.map((w) =>
              dailyStocks
                .filter((ds) => ds.date >= w.start && ds.date <= w.end)
                .reduce((s, ds) => s + ds.stockIn, 0)
            ),
            backgroundColor: '#2563EB',
            borderRadius: 4,
          },
          {
            label: 'Stock Out',
            data: weeks.map((w) =>
              dailyStocks
                .filter((ds) => ds.date >= w.start && ds.date <= w.end)
                .reduce((s, ds) => s + ds.stockOut, 0)
            ),
            backgroundColor: '#0F172A',
            borderRadius: 4,
          },
        ],
      };
    }

    if (chartGranularity === 'monthly') {
      const yr = Number(endDate.slice(0, 4));
      return {
        labels: MONTH_NAMES.map((m) => m.slice(0, 3)),
        datasets: [
          {
            label: 'Stock In',
            data: MONTH_NAMES.map((_, idx) => {
              const prefix = `${yr}-${String(idx + 1).padStart(2, '0')}`;
              return dailyStocks
                .filter((ds) => ds.date.startsWith(prefix))
                .reduce((s, ds) => s + ds.stockIn, 0);
            }),
            backgroundColor: '#2563EB',
            borderRadius: 4,
          },
          {
            label: 'Stock Out',
            data: MONTH_NAMES.map((_, idx) => {
              const prefix = `${yr}-${String(idx + 1).padStart(2, '0')}`;
              return dailyStocks
                .filter((ds) => ds.date.startsWith(prefix))
                .reduce((s, ds) => s + ds.stockOut, 0);
            }),
            backgroundColor: '#0F172A',
            borderRadius: 4,
          },
        ],
      };
    }

    // Yearly
    const years = [currentYear - 3, currentYear - 2, currentYear - 1, currentYear];
    return {
      labels: years.map(String),
      datasets: [
        {
          label: 'Stock In',
          data: years.map((yr) =>
            dailyStocks
              .filter((ds) => ds.date.startsWith(`${yr}-`))
              .reduce((s, ds) => s + ds.stockIn, 0)
          ),
          backgroundColor: '#2563EB',
          borderRadius: 4,
        },
        {
          label: 'Stock Out',
          data: years.map((yr) =>
            dailyStocks
              .filter((ds) => ds.date.startsWith(`${yr}-`))
              .reduce((s, ds) => s + ds.stockOut, 0)
          ),
          backgroundColor: '#0F172A',
          borderRadius: 4,
        },
      ],
    };
  }, [chartGranularity, dailyStocks, startDate, endDate, currentYear]);

  const formatUnitSummary = (
    extractor: (u: (typeof unitTotals)[number]) => number,
    signed = false
  ) => {
    if (unitTotals.length === 0) return '0';
    return unitTotals
      .map((u) => {
        const val = extractor(u);
        const prefix = signed && val > 0 ? '+' : '';
        return `${prefix}${val.toLocaleString()} ${u.unit}`;
      })
      .join(' · ');
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      await exportStockReportExcel({
        businessName,
        reportTitle: 'Dashboard Inventory Summary',
        dateLabel: rangeLabel,
        filename: `Dashboard_Summary_${startDate}_to_${endDate}.xlsx`,
        rows: periodSummaries,
        transactions: periodTransactions,
        productsMap,
      });
    } finally {
      setExporting(false);
    }
  };

  const yearChoices = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-white border border-slate-200 rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white border border-slate-200 rounded-xl" />
          ))}
        </div>
        <div className="h-80 bg-white border border-slate-200 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 print-container">
      <PrintHeader
        businessName={businessName}
        reportTitle="Inventory Analytics Summary"
        dateRangeLabel={rangeLabel}
      />

      {/* Prominent Date Filter System */}
      <section className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Date Filter</span>
            <span className="text-slate-400 font-normal">·</span>
            <span className="text-xs font-medium text-slate-600">{rangeLabel}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={exporting || products.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {exporting ? 'Exporting...' : 'Export Excel'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Report
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['today', 'Today'],
              ['yesterday', 'Yesterday'],
              ['week', 'This Week'],
              ['month', 'This Month'],
              ['year', 'This Year'],
              ['date', 'Select Date'],
              ['select-month', 'Select Month'],
              ['select-year', 'Select Year'],
              ['custom', 'Custom Range'],
            ] as Array<[FilterMode, string]>
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setFilterMode(mode)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                filterMode === mode
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {(filterMode === 'date' ||
          filterMode === 'select-month' ||
          filterMode === 'select-year' ||
          filterMode === 'custom') && (
          <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3">
            {filterMode === 'date' && (
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                <span>Date:</span>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num"
                />
              </label>
            )}

            {filterMode === 'select-month' && (
              <>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  {MONTH_NAMES.map((name, idx) => (
                    <option key={name} value={idx}>
                      {name}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedMonthYear}
                  onChange={(e) => setSelectedMonthYear(Number(e.target.value))}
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

            {filterMode === 'select-year' && (
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white"
              >
                {yearChoices.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            )}

            {filterMode === 'custom' && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-slate-700">From:</span>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num"
                />
                <span className="font-medium text-slate-700">To:</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num"
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Total Products</span>
            <Package className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-1.5 sm:mt-2 text-xl sm:text-2xl font-bold font-mono-num text-slate-900">
            {products.length.toLocaleString()}
          </div>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
            Active SKUs across {unitTotals.length || 0} units
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Stock In (Period)</span>
            <ArrowDownToLine className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-1.5 sm:mt-2 text-base sm:text-lg font-bold font-mono-num text-slate-900 break-words">
            {formatUnitSummary((u) => u.stockIn)}
          </div>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
            {periodTransactions.filter((t) => t.type === 'IN').length} inward entries
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Stock Out (Period)</span>
            <ArrowUpFromLine className="w-4 h-4 text-slate-700" />
          </div>
          <div className="mt-1.5 sm:mt-2 text-base sm:text-lg font-bold font-mono-num text-slate-900 break-words">
            {formatUnitSummary((u) => u.stockOut)}
          </div>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">
            {periodTransactions.filter((t) => t.type === 'OUT').length} outward entries
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Net Period Diff</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-1.5 sm:mt-2 text-base sm:text-lg font-bold font-mono-num text-slate-900 break-words">
            {formatUnitSummary((u) => u.stockIn - u.stockOut, true)}
          </div>
          <p className="mt-1 text-[11px] sm:text-xs text-slate-500">Stock In minus Out by unit</p>
        </div>
      </section>

      {/* Available Stock by Unit + Low / Out of Stock */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Available Closing Stock by Unit
            </h2>
            <span className="text-xs text-slate-500">Units isolated</span>
          </div>
          {unitTotals.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              Add products to see unit-separated inventory balances.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
              {unitTotals.map((u) => (
                <div
                  key={u.unit}
                  className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2.5 sm:px-3.5 sm:py-3"
                >
                  <div className="text-xs font-semibold text-slate-500">{u.unit}</div>
                  <div className="mt-1 text-lg sm:text-xl font-bold font-mono-num text-slate-900">
                    {u.closingStock.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {u.productCount} products
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 flex flex-col justify-between space-y-3 sm:space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-amber-700">Low Stock Products</div>
              <div className="text-xl sm:text-2xl font-bold font-mono-num text-amber-600 mt-1">
                {lowStockProducts.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stock-overview')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Inspect
            </button>
          </div>
          <div className="border-t border-slate-100 pt-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-medium text-red-700">Out of Stock Products</div>
              <div className="text-xl sm:text-2xl font-bold font-mono-num text-red-600 mt-1">
                {outOfStockProducts.length}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('stock-in')}
              className="px-3 py-1.5 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800"
            >
              Restock
            </button>
          </div>
        </div>
      </section>

      {/* Chart + Low Stock Alerts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Stock Movement Analytics</h2>
              <p className="text-xs text-slate-500">
                Inward vs outward volume over {chartGranularity} intervals
              </p>
            </div>
            <div className="no-print flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['daily', 'weekly', 'monthly', 'yearly'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setChartGranularity(g)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                    chartGranularity === g
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="h-72">
            <Bar
              data={chartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'top', align: 'end' },
                },
                scales: {
                  y: { beginAtZero: true, grid: { color: '#f1f5f9' } },
                  x: { grid: { display: false } },
                },
              }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>Low &amp; Zero Stock Alerts</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('stock-overview')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              All
            </button>
          </div>
          <div className="flex-1 divide-y divide-slate-100 overflow-y-auto max-h-72">
            {lowStockProducts.length + outOfStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">
                No low stock alerts right now.
              </p>
            ) : (
              [...outOfStockProducts, ...lowStockProducts].slice(0, 8).map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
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
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Top Moving, Slow Moving, Recent Transactions, Latest Closing Reports */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <span>Top Moving Products</span>
            </h2>
            <span className="text-xs text-slate-500">By Stock Out</span>
          </div>
          {topMoving.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No stock movement recorded in this period.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {topMoving.map((item) => (
                <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{item.product.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{item.product.company}</p>
                  </div>
                  <div className="text-right font-mono-num text-xs whitespace-nowrap">
                    <span className="text-slate-900 font-semibold">
                      Out {item.stockOut} {item.product.unit}
                    </span>
                    <span className="text-slate-400 mx-1.5">·</span>
                    <span className="text-blue-600">
                      In {item.stockIn}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-slate-200">
            <h3 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
              <TrendingDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Slow Moving Products</span>
            </h3>
            {slowMoving.length === 0 ? (
              <p className="text-xs text-slate-500">No products available.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {slowMoving.map((item) => (
                  <div key={item.product.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                    <span className="text-slate-700 truncate">{item.product.name}</span>
                    <span className="font-mono-num text-slate-500 whitespace-nowrap">
                      Bal {item.closingStock} {item.product.unit} · Mov {item.movementVolume}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">Recent Transactions</h2>
              <button
                type="button"
                onClick={() => onNavigate('stock-history')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Full History
              </button>
            </div>
            {periodTransactions.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No transactions in selected period.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {periodTransactions.slice(0, 6).map((tx) => {
                  const prod = productsMap.get(tx.productId);
                  return (
                    <div key={tx.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 truncate">
                          {prod?.name || tx.productId}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono-num">
                          {formatDisplayDate(tx.date, dateFormat)} · {tx.time}
                        </p>
                      </div>
                      <span
                        className={`font-mono-num font-semibold whitespace-nowrap ${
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
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold text-slate-700">Latest Closing Reports</h3>
              <button
                type="button"
                onClick={() => onNavigate('daily-closing')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Daily Closing
              </button>
            </div>
            {closingReports.length === 0 ? (
              <p className="text-xs text-slate-500">No daily closing reports finalized yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {closingReports.slice(0, 4).map((rep) => (
                  <div key={rep.id} className="py-2 flex items-center justify-between text-xs">
                    <span className="font-mono-num font-medium text-slate-900">
                      {formatDisplayDate(rep.date, dateFormat)}
                    </span>
                    <span className="text-slate-600">
                      {rep.totalProducts} products · {rep.status === 'CLOSED' ? 'Closed' : 'Corrected'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
