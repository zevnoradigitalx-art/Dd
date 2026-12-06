import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { a as LinearScale, c as plugin_tooltip, i as Chart, l as require_react, n as BarElement, o as plugin_legend, r as CategoryScale, s as plugin_title, t as Bar } from "./charts-BHdKCnWS.js";
import { O as Package, Q as ArrowUpFromLine, T as Printer, W as Download, Y as Calendar, c as TrendingUp, et as ArrowDownToLine, l as TrendingDown, r as require_jsx_runtime, s as TriangleAlert } from "./react-vendor-CHSd4CYz.js";
import { t as PrintHeader } from "./PrintHeader-CKU20rfX.js";
import { T as groupTotalsByUnit, _ as getYearRange, b as useAuth, f as enumerateDates, g as getTodayDateStr, h as getStartOfWeekStr, l as useInventory, m as getMonthRange, p as formatDisplayDate, u as MONTH_NAMES, v as getYesterdayDateStr, w as getActiveTransactions, x as computePeriodProductSummaries } from "./index-Bn-_e0Q5.js";
import { n as exportStockReportExcel } from "./excel-BB8zx-in.js";
// src/pages/DashboardPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
Chart.register(CategoryScale, LinearScale, BarElement, plugin_title, plugin_tooltip, plugin_legend);
var DashboardPage = ({ onNavigate }) => {
	const { settings, profile } = useAuth();
	const { products, dailyStocks, dailyIndex, transactions, closingReports, loading } = useInventory();
	const today = getTodayDateStr();
	const currentYear = Number(today.slice(0, 4));
	const currentMonth = Number(today.slice(5, 7)) - 1;
	const [filterMode, setFilterMode] = (0, import_react.useState)("today");
	const [selectedDate, setSelectedDate] = (0, import_react.useState)(today);
	const [selectedMonth, setSelectedMonth] = (0, import_react.useState)(currentMonth);
	const [selectedMonthYear, setSelectedMonthYear] = (0, import_react.useState)(currentYear);
	const [selectedYear, setSelectedYear] = (0, import_react.useState)(currentYear);
	const [customStart, setCustomStart] = (0, import_react.useState)(getStartOfWeekStr(today));
	const [customEnd, setCustomEnd] = (0, import_react.useState)(today);
	const [chartGranularity, setChartGranularity] = (0, import_react.useState)("daily");
	const [exporting, setExporting] = (0, import_react.useState)(false);
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const { startDate, endDate, rangeLabel } = (0, import_react.useMemo)(() => {
		switch (filterMode) {
			case "today": return {
				startDate: today,
				endDate: today,
				rangeLabel: `Today (${formatDisplayDate(today, dateFormat)})`
			};
			case "yesterday": {
				const y = getYesterdayDateStr(today);
				return {
					startDate: y,
					endDate: y,
					rangeLabel: `Yesterday (${formatDisplayDate(y, dateFormat)})`
				};
			}
			case "week": {
				const s = getStartOfWeekStr(today);
				return {
					startDate: s,
					endDate: today,
					rangeLabel: `This Week (${formatDisplayDate(s, dateFormat)} – ${formatDisplayDate(today, dateFormat)})`
				};
			}
			case "month": {
				const r = getMonthRange(currentYear, currentMonth);
				return {
					startDate: r.start,
					endDate: r.end,
					rangeLabel: `${MONTH_NAMES[currentMonth]} ${currentYear}`
				};
			}
			case "year": {
				const r = getYearRange(currentYear);
				return {
					startDate: r.start,
					endDate: r.end,
					rangeLabel: `Year ${currentYear}`
				};
			}
			case "date": return {
				startDate: selectedDate,
				endDate: selectedDate,
				rangeLabel: formatDisplayDate(selectedDate, dateFormat)
			};
			case "select-month": {
				const r = getMonthRange(selectedMonthYear, selectedMonth);
				return {
					startDate: r.start,
					endDate: r.end,
					rangeLabel: `${MONTH_NAMES[selectedMonth]} ${selectedMonthYear}`
				};
			}
			case "select-year": {
				const r = getYearRange(selectedYear);
				return {
					startDate: r.start,
					endDate: r.end,
					rangeLabel: `Year ${selectedYear}`
				};
			}
			case "custom": {
				const s = customStart <= customEnd ? customStart : customEnd;
				const e = customStart <= customEnd ? customEnd : customStart;
				return {
					startDate: s,
					endDate: e,
					rangeLabel: `${formatDisplayDate(s, dateFormat)} – ${formatDisplayDate(e, dateFormat)}`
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
		customEnd
	]);
	const periodSummaries = (0, import_react.useMemo)(() => computePeriodProductSummaries(products, dailyIndex, startDate, endDate), [
		products,
		dailyIndex,
		startDate,
		endDate
	]);
	const unitTotals = (0, import_react.useMemo)(() => groupTotalsByUnit(periodSummaries), [periodSummaries]);
	const lowStockProducts = (0, import_react.useMemo)(() => products.filter((p) => p.currentStock > 0 && p.currentStock <= p.minStock), [products]);
	const outOfStockProducts = (0, import_react.useMemo)(() => products.filter((p) => p.currentStock <= 0), [products]);
	const activeTx = (0, import_react.useMemo)(() => getActiveTransactions(transactions), [transactions]);
	const periodTransactions = (0, import_react.useMemo)(() => activeTx.filter((t) => t.date >= startDate && t.date <= endDate), [
		activeTx,
		startDate,
		endDate
	]);
	const productsMap = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		products.forEach((p) => m.set(p.id, p));
		return m;
	}, [products]);
	const { topMoving, slowMoving } = (0, import_react.useMemo)(() => {
		const ranked = [...periodSummaries].map((s) => ({
			...s,
			movementVolume: s.stockIn + s.stockOut
		})).sort((a, b) => b.stockOut - a.stockOut || b.movementVolume - a.movementVolume);
		return {
			topMoving: ranked.filter((r) => r.movementVolume > 0).slice(0, 5),
			slowMoving: [...ranked].sort((a, b) => a.movementVolume - b.movementVolume).slice(0, 5)
		};
	}, [periodSummaries]);
	const chartData = (0, import_react.useMemo)(() => {
		if (chartGranularity === "daily") {
			const diffDates = enumerateDates(startDate, endDate, 31);
			const labelsDates = diffDates.length > 1 ? diffDates : enumerateDates((() => {
				const d = /* @__PURE__ */ new Date(endDate + "T00:00:00");
				d.setDate(d.getDate() - 13);
				return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
			})(), endDate, 14);
			const inSeries = labelsDates.map((d) => dailyStocks.filter((ds) => ds.date === d).reduce((sum, ds) => sum + ds.stockIn, 0));
			const outSeries = labelsDates.map((d) => dailyStocks.filter((ds) => ds.date === d).reduce((sum, ds) => sum + ds.stockOut, 0));
			return {
				labels: labelsDates.map((d) => d.slice(5)),
				datasets: [{
					label: "Stock In",
					data: inSeries,
					backgroundColor: "#2563EB",
					borderRadius: 4
				}, {
					label: "Stock Out",
					data: outSeries,
					backgroundColor: "#0F172A",
					borderRadius: 4
				}]
			};
		}
		if (chartGranularity === "weekly") {
			const weeks = [];
			const base = /* @__PURE__ */ new Date(endDate + "T00:00:00");
			for (let w = 7; w >= 0; w--) {
				const wEnd = new Date(base);
				wEnd.setDate(wEnd.getDate() - w * 7);
				const wStart = new Date(wEnd);
				wStart.setDate(wStart.getDate() - 6);
				const fmt = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
				weeks.push({
					label: `${fmt(wStart).slice(5)}`,
					start: fmt(wStart),
					end: fmt(wEnd)
				});
			}
			return {
				labels: weeks.map((w) => `Wk ${w.label}`),
				datasets: [{
					label: "Stock In",
					data: weeks.map((w) => dailyStocks.filter((ds) => ds.date >= w.start && ds.date <= w.end).reduce((s, ds) => s + ds.stockIn, 0)),
					backgroundColor: "#2563EB",
					borderRadius: 4
				}, {
					label: "Stock Out",
					data: weeks.map((w) => dailyStocks.filter((ds) => ds.date >= w.start && ds.date <= w.end).reduce((s, ds) => s + ds.stockOut, 0)),
					backgroundColor: "#0F172A",
					borderRadius: 4
				}]
			};
		}
		if (chartGranularity === "monthly") {
			const yr = Number(endDate.slice(0, 4));
			return {
				labels: MONTH_NAMES.map((m) => m.slice(0, 3)),
				datasets: [{
					label: "Stock In",
					data: MONTH_NAMES.map((_, idx) => {
						const prefix = `${yr}-${String(idx + 1).padStart(2, "0")}`;
						return dailyStocks.filter((ds) => ds.date.startsWith(prefix)).reduce((s, ds) => s + ds.stockIn, 0);
					}),
					backgroundColor: "#2563EB",
					borderRadius: 4
				}, {
					label: "Stock Out",
					data: MONTH_NAMES.map((_, idx) => {
						const prefix = `${yr}-${String(idx + 1).padStart(2, "0")}`;
						return dailyStocks.filter((ds) => ds.date.startsWith(prefix)).reduce((s, ds) => s + ds.stockOut, 0);
					}),
					backgroundColor: "#0F172A",
					borderRadius: 4
				}]
			};
		}
		const years = [
			currentYear - 3,
			currentYear - 2,
			currentYear - 1,
			currentYear
		];
		return {
			labels: years.map(String),
			datasets: [{
				label: "Stock In",
				data: years.map((yr) => dailyStocks.filter((ds) => ds.date.startsWith(`${yr}-`)).reduce((s, ds) => s + ds.stockIn, 0)),
				backgroundColor: "#2563EB",
				borderRadius: 4
			}, {
				label: "Stock Out",
				data: years.map((yr) => dailyStocks.filter((ds) => ds.date.startsWith(`${yr}-`)).reduce((s, ds) => s + ds.stockOut, 0)),
				backgroundColor: "#0F172A",
				borderRadius: 4
			}]
		};
	}, [
		chartGranularity,
		dailyStocks,
		startDate,
		endDate,
		currentYear
	]);
	const formatUnitSummary = (extractor, signed = false) => {
		if (unitTotals.length === 0) return "0";
		return unitTotals.map((u) => {
			const val = extractor(u);
			return `${signed && val > 0 ? "+" : ""}${val.toLocaleString()} ${u.unit}`;
		}).join(" · ");
	};
	const handleExportExcel = async () => {
		setExporting(true);
		try {
			await exportStockReportExcel({
				businessName,
				reportTitle: "Dashboard Inventory Summary",
				dateLabel: rangeLabel,
				filename: `Dashboard_Summary_${startDate}_to_${endDate}.xlsx`,
				rows: periodSummaries,
				transactions: periodTransactions,
				productsMap
			});
		} finally {
			setExporting(false);
		}
	};
	const yearChoices = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 animate-pulse",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-20 bg-white border border-slate-200 rounded-xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					1,
					2,
					3,
					4
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 bg-white border border-slate-200 rounded-xl" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-80 bg-white border border-slate-200 rounded-xl" })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 print-container",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHeader, {
				businessName,
				reportTitle: "Inventory Analytics Summary",
				dateRangeLabel: rangeLabel
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 text-sm font-semibold text-slate-900",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calendar, { className: "w-4 h-4 text-blue-600" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Date Filter" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-slate-400 font-normal",
									children: "·"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs font-medium text-slate-600",
									children: rangeLabel
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportExcel,
								disabled: exporting || products.length === 0,
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), exporting ? "Exporting..." : "Export Excel"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => window.print(),
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print Report"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							["today", "Today"],
							["yesterday", "Yesterday"],
							["week", "This Week"],
							["month", "This Month"],
							["year", "This Year"],
							["date", "Select Date"],
							["select-month", "Select Month"],
							["select-year", "Select Year"],
							["custom", "Custom Range"]
						].map(([mode, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFilterMode(mode),
							className: `px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${filterMode === mode ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`,
							children: label
						}, mode))
					}),
					(filterMode === "date" || filterMode === "select-month" || filterMode === "select-year" || filterMode === "custom") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3",
						children: [
							filterMode === "date" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs font-medium text-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Date:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: selectedDate,
									onChange: (e) => setSelectedDate(e.target.value),
									className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num"
								})]
							}),
							filterMode === "select-month" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: selectedMonth,
								onChange: (e) => setSelectedMonth(Number(e.target.value)),
								className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white",
								children: MONTH_NAMES.map((name, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: idx,
									children: name
								}, name))
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: selectedMonthYear,
								onChange: (e) => setSelectedMonthYear(Number(e.target.value)),
								className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white",
								children: yearChoices.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: y,
									children: y
								}, y))
							})] }),
							filterMode === "select-year" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: selectedYear,
								onChange: (e) => setSelectedYear(Number(e.target.value)),
								className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white",
								children: yearChoices.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: y,
									children: y
								}, y))
							}),
							filterMode === "custom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-slate-700",
										children: "From:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: customStart,
										onChange: (e) => setCustomStart(e.target.value),
										className: "px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-slate-700",
										children: "To:"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "date",
										value: customEnd,
										onChange: (e) => setCustomEnd(e.target.value),
										className: "px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num"
									})
								]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-medium text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Total Products" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Package, { className: "w-4 h-4 text-slate-400" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1.5 sm:mt-2 text-xl sm:text-2xl font-bold font-mono-num text-slate-900",
								children: products.length.toLocaleString()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-[11px] sm:text-xs text-slate-500",
								children: [
									"Active SKUs across ",
									unitTotals.length || 0,
									" units"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-medium text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stock In (Period)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownToLine, { className: "w-4 h-4 text-blue-600" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1.5 sm:mt-2 text-base sm:text-lg font-bold font-mono-num text-slate-900 break-words",
								children: formatUnitSummary((u) => u.stockIn)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-[11px] sm:text-xs text-slate-500",
								children: [periodTransactions.filter((t) => t.type === "IN").length, " inward entries"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-medium text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Stock Out (Period)" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpFromLine, { className: "w-4 h-4 text-slate-700" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1.5 sm:mt-2 text-base sm:text-lg font-bold font-mono-num text-slate-900 break-words",
								children: formatUnitSummary((u) => u.stockOut)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-[11px] sm:text-xs text-slate-500",
								children: [periodTransactions.filter((t) => t.type === "OUT").length, " outward entries"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between text-xs font-medium text-slate-500",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Net Period Diff" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-emerald-600" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1.5 sm:mt-2 text-base sm:text-lg font-bold font-mono-num text-slate-900 break-words",
								children: formatUnitSummary((u) => u.stockIn - u.stockOut, true)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-[11px] sm:text-xs text-slate-500",
								children: "Stock In minus Out by unit"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-3 sm:gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-slate-900",
							children: "Available Closing Stock by Unit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs text-slate-500",
							children: "Units isolated"
						})]
					}), unitTotals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 py-4",
						children: "Add products to see unit-separated inventory balances."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3",
						children: unitTotals.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2.5 sm:px-3.5 sm:py-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs font-semibold text-slate-500",
									children: u.unit
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1 text-lg sm:text-xl font-bold font-mono-num text-slate-900",
									children: u.closingStock.toLocaleString()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-[11px] text-slate-500 mt-0.5",
									children: [u.productCount, " products"]
								})
							]
						}, u.unit))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 flex flex-col justify-between space-y-3 sm:space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium text-amber-700",
							children: "Low Stock Products"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl sm:text-2xl font-bold font-mono-num text-amber-600 mt-1",
							children: lowStockProducts.length
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("stock-overview"),
							className: "text-xs font-medium text-blue-600 hover:text-blue-700",
							children: "Inspect"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-t border-slate-100 pt-3 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium text-red-700",
							children: "Out of Stock Products"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xl sm:text-2xl font-bold font-mono-num text-red-600 mt-1",
							children: outOfStockProducts.length
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("stock-in"),
							className: "px-3 py-1.5 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800",
							children: "Restock"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-slate-900",
							children: "Stock Movement Analytics"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500",
							children: [
								"Inward vs outward volume over ",
								chartGranularity,
								" intervals"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "no-print flex items-center gap-1 p-1 bg-slate-100 rounded-lg",
							children: [
								"daily",
								"weekly",
								"monthly",
								"yearly"
							].map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setChartGranularity(g),
								className: `px-2.5 py-1 text-xs font-medium rounded-md capitalize transition-colors ${chartGranularity === g ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`,
								children: g
							}, g))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-72",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							data: chartData,
							options: {
								responsive: true,
								maintainAspectRatio: false,
								plugins: { legend: {
									position: "top",
									align: "end"
								} },
								scales: {
									y: {
										beginAtZero: true,
										grid: { color: "#f1f5f9" }
									},
									x: { grid: { display: false } }
								}
							}
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-xl p-5 flex flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "text-sm font-semibold text-slate-900 flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Low & Zero Stock Alerts" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("stock-overview"),
							className: "text-xs font-medium text-blue-600 hover:text-blue-700",
							children: "All"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 divide-y divide-slate-100 overflow-y-auto max-h-72",
						children: lowStockProducts.length + outOfStockProducts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 py-8 text-center",
							children: "No low stock alerts right now."
						}) : [...outOfStockProducts, ...lowStockProducts].slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-2.5 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-900 truncate",
									children: p.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500 truncate",
									children: [
										p.company,
										" · Min ",
										p.minStock,
										" ",
										p.unit
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: `text-xs font-mono-num font-semibold whitespace-nowrap ${p.currentStock <= 0 ? "text-red-600" : "text-amber-600"}`,
								children: [
									p.currentStock,
									" ",
									p.unit
								]
							})]
						}, p.id))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-xl p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-sm font-semibold text-slate-900 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Top Moving Products" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs text-slate-500",
								children: "By Stock Out"
							})]
						}),
						topMoving.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500 py-4",
							children: "No stock movement recorded in this period."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100",
							children: topMoving.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2.5 flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-900 truncate",
										children: item.product.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 truncate",
										children: item.product.company
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "text-right font-mono-num text-xs whitespace-nowrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-900 font-semibold",
											children: [
												"Out ",
												item.stockOut,
												" ",
												item.product.unit
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-400 mx-1.5",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-blue-600",
											children: ["In ", item.stockIn]
										})
									]
								})]
							}, item.product.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-3 border-t border-slate-200",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingDown, { className: "w-3.5 h-3.5 text-slate-400" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Slow Moving Products" })]
							}), slowMoving.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: "No products available."
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "divide-y divide-slate-100",
								children: slowMoving.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 flex items-center justify-between gap-3 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-700 truncate",
										children: item.product.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num text-slate-500 whitespace-nowrap",
										children: [
											"Bal ",
											item.closingStock,
											" ",
											item.product.unit,
											" · Mov ",
											item.movementVolume
										]
									})]
								}, item.product.id))
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-xl p-5 space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-sm font-semibold text-slate-900",
							children: "Recent Transactions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("stock-history"),
							className: "text-xs font-medium text-blue-600 hover:text-blue-700",
							children: "Full History"
						})]
					}), periodTransactions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500 py-4",
						children: "No transactions in selected period."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-100",
						children: periodTransactions.slice(0, 6).map((tx) => {
							const prod = productsMap.get(tx.productId);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between gap-3 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-slate-900 truncate",
										children: prod?.name || tx.productId
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500 font-mono-num",
										children: [
											formatDisplayDate(tx.date, dateFormat),
											" · ",
											tx.time
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: `font-mono-num font-semibold whitespace-nowrap ${tx.type === "IN" ? "text-emerald-700" : tx.type === "OUT" ? "text-red-700" : "text-amber-700"}`,
									children: [
										tx.type,
										" ",
										tx.quantity,
										" ",
										tx.unit
									]
								})]
							}, tx.id);
						})
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pt-3 border-t border-slate-200",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between mb-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-xs font-semibold text-slate-700",
								children: "Latest Closing Reports"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onNavigate("daily-closing"),
								className: "text-xs font-medium text-blue-600 hover:text-blue-700",
								children: "Daily Closing"
							})]
						}), closingReports.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "No daily closing reports finalized yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100",
							children: closingReports.slice(0, 4).map((rep) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-2 flex items-center justify-between text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num font-medium text-slate-900",
									children: formatDisplayDate(rep.date, dateFormat)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-slate-600",
									children: [
										rep.totalProducts,
										" products · ",
										rep.status === "CLOSED" ? "Closed" : "Corrected"
									]
								})]
							}, rep.id))
						})]
					})]
				})]
			})
		]
	});
};
export { DashboardPage };
