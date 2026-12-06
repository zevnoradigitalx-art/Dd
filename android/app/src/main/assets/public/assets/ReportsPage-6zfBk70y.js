import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { T as Printer, W as Download, r as require_jsx_runtime } from "./react-vendor-CHSd4CYz.js";
import { t as PrintHeader } from "./PrintHeader-CKU20rfX.js";
import { S as computeProductSnapshotForDate, T as groupTotalsByUnit, _ as getYearRange, b as useAuth, f as enumerateDates, g as getTodayDateStr, h as getStartOfWeekStr, l as useInventory, m as getMonthRange, p as formatDisplayDate, u as MONTH_NAMES, w as getActiveTransactions, x as computePeriodProductSummaries } from "./index-Bn-_e0Q5.js";
import { n as exportStockReportExcel, r as exportTransactionListExcel } from "./excel-BB8zx-in.js";
// src/pages/ReportsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ReportsPage = () => {
	const { settings, profile } = useAuth();
	const { products, dailyStocks, dailyIndex, transactions, physicalCounts } = useInventory();
	const today = getTodayDateStr();
	const currentYear = Number(today.slice(0, 4));
	const currentMonth = Number(today.slice(5, 7)) - 1;
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const [tab, setTab] = (0, import_react.useState)("daily");
	const [dailyDate, setDailyDate] = (0, import_react.useState)(today);
	const [monthIdx, setMonthIdx] = (0, import_react.useState)(currentMonth);
	const [monthYear, setMonthYear] = (0, import_react.useState)(currentYear);
	const [yearVal, setYearVal] = (0, import_react.useState)(currentYear);
	const [fromDate, setFromDate] = (0, import_react.useState)(getStartOfWeekStr(today));
	const [toDate, setToDate] = (0, import_react.useState)(today);
	const [productFilter, setProductFilter] = (0, import_react.useState)("");
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("");
	const [companyFilter, setCompanyFilter] = (0, import_react.useState)("");
	const [unitFilter, setUnitFilter] = (0, import_react.useState)("");
	const [txTypeFilter, setTxTypeFilter] = (0, import_react.useState)("");
	const { startDate, endDate, titleLabel, dateLabel } = (0, import_react.useMemo)(() => {
		if (tab === "daily") return {
			startDate: dailyDate,
			endDate: dailyDate,
			titleLabel: "Daily Stock Report",
			dateLabel: formatDisplayDate(dailyDate, dateFormat)
		};
		if (tab === "monthly") {
			const r = getMonthRange(monthYear, monthIdx);
			return {
				startDate: r.start,
				endDate: r.end,
				titleLabel: "Monthly Stock Report",
				dateLabel: `${MONTH_NAMES[monthIdx]} ${monthYear}`
			};
		}
		if (tab === "yearly") {
			const r = getYearRange(yearVal);
			return {
				startDate: r.start,
				endDate: r.end,
				titleLabel: "Yearly Stock Report",
				dateLabel: `Year ${yearVal}`
			};
		}
		const s = fromDate <= toDate ? fromDate : toDate;
		const e = fromDate <= toDate ? toDate : fromDate;
		return {
			startDate: s,
			endDate: e,
			titleLabel: "Custom Inventory Report",
			dateLabel: `${formatDisplayDate(s, dateFormat)} – ${formatDisplayDate(e, dateFormat)}`
		};
	}, [
		tab,
		dailyDate,
		monthIdx,
		monthYear,
		yearVal,
		fromDate,
		toDate,
		dateFormat
	]);
	const productsMap = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		products.forEach((p) => m.set(p.id, p));
		return m;
	}, [products]);
	const filteredProducts = (0, import_react.useMemo)(() => {
		return products.filter((p) => {
			if (tab === "custom") {
				if (productFilter && p.id !== productFilter) return false;
				if (categoryFilter && p.category !== categoryFilter) return false;
				if (companyFilter && p.company !== companyFilter) return false;
				if (unitFilter && p.unit !== unitFilter) return false;
			}
			return true;
		});
	}, [
		products,
		tab,
		productFilter,
		categoryFilter,
		companyFilter,
		unitFilter
	]);
	const summaries = (0, import_react.useMemo)(() => {
		if (tab === "daily") return filteredProducts.map((p) => computeProductSnapshotForDate(p, dailyDate, dailyIndex));
		return computePeriodProductSummaries(filteredProducts, dailyIndex, startDate, endDate);
	}, [
		tab,
		filteredProducts,
		dailyDate,
		dailyIndex,
		startDate,
		endDate
	]);
	const unitTotals = (0, import_react.useMemo)(() => groupTotalsByUnit(summaries), [summaries]);
	const activeTx = (0, import_react.useMemo)(() => getActiveTransactions(transactions), [transactions]);
	const periodTx = (0, import_react.useMemo)(() => {
		return activeTx.filter((t) => {
			if (t.date < startDate || t.date > endDate) return false;
			if (tab === "custom") {
				if (productFilter && t.productId !== productFilter) return false;
				if (txTypeFilter && t.type !== txTypeFilter) return false;
				const p = productsMap.get(t.productId);
				if (categoryFilter && p?.category !== categoryFilter) return false;
				if (companyFilter && p?.company !== companyFilter) return false;
				if (unitFilter && t.unit !== unitFilter) return false;
			}
			return true;
		});
	}, [
		activeTx,
		startDate,
		endDate,
		tab,
		productFilter,
		txTypeFilter,
		categoryFilter,
		companyFilter,
		unitFilter,
		productsMap
	]);
	const periodPhysicalCounts = (0, import_react.useMemo)(() => physicalCounts.filter((c) => c.date >= startDate && c.date <= endDate), [
		physicalCounts,
		startDate,
		endDate
	]);
	const monthlyDailyBreakdown = (0, import_react.useMemo)(() => {
		if (tab !== "monthly") return [];
		return enumerateDates(startDate, endDate, 31).map((d) => {
			const recs = dailyStocks.filter((ds) => ds.date === d);
			return {
				date: d,
				stockIn: recs.reduce((s, r) => s + r.stockIn, 0),
				stockOut: recs.reduce((s, r) => s + r.stockOut, 0),
				activeCount: recs.length
			};
		});
	}, [
		tab,
		startDate,
		endDate,
		dailyStocks
	]);
	const yearlyMonthlyBreakdown = (0, import_react.useMemo)(() => {
		if (tab !== "yearly") return [];
		return MONTH_NAMES.map((mName, idx) => {
			const prefix = `${yearVal}-${String(idx + 1).padStart(2, "0")}`;
			const recs = dailyStocks.filter((ds) => ds.date.startsWith(prefix));
			return {
				month: mName,
				stockIn: recs.reduce((s, r) => s + r.stockIn, 0),
				stockOut: recs.reduce((s, r) => s + r.stockOut, 0)
			};
		});
	}, [
		tab,
		yearVal,
		dailyStocks
	]);
	const categories = (0, import_react.useMemo)(() => Array.from(new Set(products.map((p) => p.category))).sort(), [products]);
	const companies = (0, import_react.useMemo)(() => Array.from(new Set(products.map((p) => p.company))).sort(), [products]);
	const units = (0, import_react.useMemo)(() => Array.from(new Set(products.map((p) => p.unit))).sort(), [products]);
	const yearChoices = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i);
	const handleExportMain = async () => {
		await exportStockReportExcel({
			businessName,
			reportTitle: titleLabel,
			dateLabel,
			filename: `${titleLabel.replace(/\s+/g, "_")}_${startDate}_to_${endDate}.xlsx`,
			rows: summaries,
			transactions: periodTx,
			physicalCounts: periodPhysicalCounts,
			productsMap
		});
	};
	const handleExportType = async (type) => {
		await exportTransactionListExcel({
			businessName,
			reportTitle: type === "IN" ? "Stock In Report" : "Stock Out Report",
			dateLabel,
			filename: `Stock_${type}_Report_${startDate}_to_${endDate}.xlsx`,
			transactions: periodTx.filter((t) => t.type === type),
			productsMap
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 print-container",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHeader, {
				businessName,
				reportTitle: titleLabel,
				dateRangeLabel: dateLabel
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg",
						children: [
							["daily", "Daily Report"],
							["monthly", "Monthly Report"],
							["yearly", "Yearly Report"],
							["custom", "Custom Report"]
						].map(([t, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setTab(t),
							className: `px-3 py-1.5 rounded-md text-xs font-medium ${tab === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`,
							children: label
						}, t))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExportMain,
								disabled: summaries.length === 0,
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }),
									"Export ",
									tab.charAt(0).toUpperCase() + tab.slice(1),
									" Excel"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleExportType("IN"),
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Stock In Excel"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => handleExportType("OUT"),
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Stock Out Excel"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => window.print(),
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print A4"]
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3 pt-1",
					children: [
						tab === "daily" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs font-medium text-slate-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Select Date:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: dailyDate,
								max: today,
								onChange: (e) => setDailyDate(e.target.value),
								className: "px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num"
							})]
						}),
						tab === "monthly" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: monthIdx,
							onChange: (e) => setMonthIdx(Number(e.target.value)),
							className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white",
							children: MONTH_NAMES.map((m, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: idx,
								children: m
							}, m))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: monthYear,
							onChange: (e) => setMonthYear(Number(e.target.value)),
							className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white",
							children: yearChoices.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: y,
								children: y
							}, y))
						})] }),
						tab === "yearly" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: yearVal,
							onChange: (e) => setYearVal(Number(e.target.value)),
							className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num bg-white",
							children: yearChoices.map((y) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: y,
								children: y
							}, y))
						}),
						tab === "custom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: fromDate,
									onChange: (e) => setFromDate(e.target.value),
									className: "w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 font-mono-num"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: toDate,
									onChange: (e) => setToDate(e.target.value),
									className: "w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 font-mono-num"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: productFilter,
									onChange: (e) => setProductFilter(e.target.value),
									className: "w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Products"
									}), products.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: p.id,
										children: p.name
									}, p.id))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: categoryFilter,
									onChange: (e) => setCategoryFilter(e.target.value),
									className: "w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Categories"
									}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c
									}, c))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: companyFilter,
									onChange: (e) => setCompanyFilter(e.target.value),
									className: "w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Companies"
									}), companies.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c
									}, c))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: unitFilter,
									onChange: (e) => setUnitFilter(e.target.value),
									className: "w-full min-w-0 px-2.5 py-2 rounded-lg border border-slate-300 bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Units"
									}), units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: u,
										children: u
									}, u))]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: txTypeFilter,
									onChange: (e) => setTxTypeFilter(e.target.value),
									className: "w-full min-w-0 col-span-2 sm:col-span-1 px-2.5 py-2 rounded-lg border border-slate-300 bg-white",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "All Movement Types"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "IN",
											children: "Stock In"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "OUT",
											children: "Stock Out"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "ADJUSTMENT",
											children: "Adjustment"
										})
									]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-xs font-semibold text-slate-700 mb-3",
					children: [
						titleLabel,
						" — Totals Grouped by Unit (",
						dateLabel,
						")"
					]
				}), unitTotals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-500",
					children: "No unit data available for this selection."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 text-slate-500",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-4",
									children: "Unit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "Products"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "Opening"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "Total Stock In"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "Total Stock Out"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pl-3 text-right",
									children: "Closing"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100 font-mono-num",
							children: unitTotals.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-4 font-semibold text-slate-900",
									children: u.unit
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-3 text-right",
									children: u.productCount
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-3 text-right",
									children: u.openingStock
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-3 text-right text-emerald-700",
									children: u.stockIn
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-3 text-right text-red-700",
									children: u.stockOut
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pl-3 text-right font-bold text-slate-900",
									children: u.closingStock
								})
							] }, u.unit))
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden grid grid-cols-1 sm:grid-cols-2 gap-2.5",
					children: unitTotals.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-semibold text-slate-900",
								children: [
									u.unit,
									" (",
									u.productCount,
									" items)"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num font-bold text-slate-900",
								children: ["Close: ", u.closingStock]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-3 gap-2 text-center font-mono-num text-[11px] bg-white rounded-md p-1.5 border border-slate-100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[10px] text-slate-400",
									children: "Open"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold",
									children: u.openingStock
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[10px] text-slate-400",
									children: "In"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-emerald-700",
									children: ["+", u.stockIn]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-[10px] text-slate-400",
									children: "Out"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-red-700",
									children: ["−", u.stockOut]
								})] })
							]
						})]
					}, u.unit))
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-4 sm:px-5 py-3 border-b border-slate-200 bg-slate-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
							className: "text-xs font-semibold text-slate-800",
							children: [
								"Product-Wise Movement & Closing (",
								summaries.length,
								" products)"
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden md:block overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left border-collapse text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-slate-200 text-slate-600 bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4",
										children: "Product"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4",
										children: "Category"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4",
										children: "Company"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4",
										children: "Unit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4 text-right",
										children: "Opening"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4 text-right",
										children: "Stock In"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4 text-right",
										children: "Stock Out"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4 text-right",
										children: "Adj"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2.5 px-4 text-right",
										children: "Closing"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-slate-100",
								children: summaries.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 font-semibold text-slate-900",
										children: s.product.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-slate-600",
										children: s.product.category
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-slate-600",
										children: s.product.company
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 font-mono-num",
										children: s.product.unit
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-right font-mono-num",
										children: s.openingStock
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-right font-mono-num text-emerald-700",
										children: s.stockIn
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-right font-mono-num text-red-700",
										children: s.stockOut
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-right font-mono-num",
										children: s.adjustmentNet
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2 px-4 text-right font-mono-num font-bold text-slate-900",
										children: s.closingStock
									})
								] }, s.product.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:hidden divide-y divide-slate-100",
						children: summaries.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-slate-900 truncate",
										children: s.product.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-[11px] text-slate-500 truncate",
										children: [
											s.product.company,
											" · ",
											s.product.category,
											" · ",
											s.product.unit
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-xs font-bold text-slate-900 whitespace-nowrap",
									children: ["Close: ", s.closingStock]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-4 gap-2 bg-slate-50 rounded-lg p-2 text-center font-mono-num text-[11px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-400",
										children: "Open"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-800",
										children: s.openingStock
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-400",
										children: "In"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-emerald-700",
										children: ["+", s.stockIn]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-400",
										children: "Out"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "font-semibold text-red-700",
										children: ["−", s.stockOut]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-400",
										children: "Adj"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-semibold text-slate-700",
										children: s.adjustmentNet
									})] })
								]
							})]
						}, s.product.id))
					})
				]
			}),
			tab === "monthly" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 py-3 border-b border-slate-200 bg-slate-50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-semibold text-slate-800",
						children: [
							"Daily Breakdown — ",
							MONTH_NAMES[monthIdx],
							" ",
							monthYear
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-4",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-4 text-right",
									children: "Stock In Total"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-4 text-right",
									children: "Stock Out Total"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100 font-mono-num",
							children: monthlyDailyBreakdown.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-4",
									children: formatDisplayDate(d.date, dateFormat)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-4 text-right text-emerald-700",
									children: d.stockIn
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-4 text-right text-red-700",
									children: d.stockOut
								})
							] }, d.date))
						})]
					})
				})]
			}),
			tab === "yearly" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 py-3 border-b border-slate-200 bg-slate-50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						className: "text-xs font-semibold text-slate-800",
						children: ["Monthly Summary — ", yearVal]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-4",
									children: "Month"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-4 text-right",
									children: "Stock In"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-4 text-right",
									children: "Stock Out"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100 font-mono-num",
							children: yearlyMonthlyBreakdown.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-4 font-sans font-medium",
									children: m.month
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-4 text-right text-emerald-700",
									children: m.stockIn
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-4 text-right text-red-700",
									children: m.stockOut
								})
							] }, m.month))
						})]
					})
				})]
			})
		]
	});
};
export { ReportsPage };
