import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { C as RotateCcw, G as CircleCheck, M as Lock, T as Printer, W as Download, X as CalendarCheck2, i as X, r as require_jsx_runtime, s as TriangleAlert } from "./react-vendor-CHSd4CYz.js";
import { t as PrintHeader } from "./PrintHeader-CKU20rfX.js";
import { S as computeProductSnapshotForDate, T as groupTotalsByUnit, b as useAuth, d as addDays, g as getTodayDateStr, k as FIELD_LIMITS, l as useInventory, p as formatDisplayDate, w as getActiveTransactions } from "./index-Bn-_e0Q5.js";
import { n as exportStockReportExcel } from "./excel-BB8zx-in.js";
// src/pages/DailyClosingPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var DailyClosingPage = () => {
	const { settings, profile } = useAuth();
	const { products, dailyIndex, transactions, physicalCounts, closingReports, finalizeDailyClosing, applyHistoricalCorrection } = useInventory();
	const today = getTodayDateStr();
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const [selectedDate, setSelectedDate] = (0, import_react.useState)(today);
	const [closingNote, setClosingNote] = (0, import_react.useState)("");
	const [confirmCloseOpen, setConfirmCloseOpen] = (0, import_react.useState)(false);
	const [closingBusy, setClosingBusy] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [correctionTarget, setCorrectionTarget] = (0, import_react.useState)(null);
	const [correctionQty, setCorrectionQty] = (0, import_react.useState)(0);
	const [correctionReason, setCorrectionReason] = (0, import_react.useState)("");
	const [correctingBusy, setCorrectingBusy] = (0, import_react.useState)(false);
	const report = (0, import_react.useMemo)(() => closingReports.find((r) => r.date === selectedDate), [closingReports, selectedDate]);
	const activeProducts = (0, import_react.useMemo)(() => products.filter((p) => p.createdDate <= selectedDate), [products, selectedDate]);
	const snapshots = (0, import_react.useMemo)(() => activeProducts.map((p) => computeProductSnapshotForDate(p, selectedDate, dailyIndex)), [
		activeProducts,
		selectedDate,
		dailyIndex
	]);
	const dayTransactions = (0, import_react.useMemo)(() => getActiveTransactions(transactions).filter((t) => t.date === selectedDate), [transactions, selectedDate]);
	const dayCounts = (0, import_react.useMemo)(() => physicalCounts.filter((c) => c.date === selectedDate), [physicalCounts, selectedDate]);
	const dayDifferences = (0, import_react.useMemo)(() => dayCounts.filter((c) => c.difference !== 0), [dayCounts]);
	const unitTotals = (0, import_react.useMemo)(() => groupTotalsByUnit(snapshots), [snapshots]);
	const negativeBalances = (0, import_react.useMemo)(() => snapshots.filter((s) => s.closingStock < 0), [snapshots]);
	const productsMap = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		products.forEach((p) => m.set(p.id, p));
		return m;
	}, [products]);
	const handleConfirmClose = async () => {
		setErrorMsg(null);
		setClosingBusy(true);
		try {
			await finalizeDailyClosing(selectedDate, closingNote);
			setConfirmCloseOpen(false);
			setClosingNote("");
			setFeedback(`Day ${formatDisplayDate(selectedDate, dateFormat)} closed and locked. Closing balances automatically carried into ${formatDisplayDate(addDays(selectedDate, 1), dateFormat)} opening.`);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Failed to close day");
		} finally {
			setClosingBusy(false);
		}
	};
	const handleSubmitCorrection = async (e) => {
		e.preventDefault();
		if (!correctionTarget || !correctionReason.trim()) return;
		setErrorMsg(null);
		setCorrectingBusy(true);
		try {
			await applyHistoricalCorrection({
				date: selectedDate,
				productId: correctionTarget.product.id,
				newQuantityForDay: correctionQty,
				mode: "SET_CLOSING",
				reason: correctionReason
			});
			setFeedback(`Authorized correction applied to "${correctionTarget.product.name}" on ${formatDisplayDate(selectedDate, dateFormat)}. Subsequent opening and closing balances recalculated.`);
			setCorrectionTarget(null);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Correction failed");
		} finally {
			setCorrectingBusy(false);
		}
	};
	const handleExport = async () => {
		await exportStockReportExcel({
			businessName,
			reportTitle: "Daily Closing Report",
			dateLabel: `Closing Date: ${formatDisplayDate(selectedDate, dateFormat)}`,
			filename: `Daily_Closing_${selectedDate}.xlsx`,
			rows: snapshots,
			transactions: dayTransactions,
			physicalCounts: dayCounts,
			productsMap
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 print-container",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHeader, {
				businessName,
				reportTitle: "Daily Stock Closing Report",
				dateRangeLabel: `Closing Date: ${formatDisplayDate(selectedDate, dateFormat)}`,
				subtitle: report ? `Status: ${report.status}` : "Status: Pending Closing"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs font-medium text-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Closing Date:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: selectedDate,
									max: today,
									onChange: (e) => setSelectedDate(e.target.value),
									className: "px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: `text-xs font-semibold ${report?.status === "CLOSED" ? "text-emerald-700" : report?.status === "REOPENED_CORRECTED" ? "text-amber-700" : "text-slate-600"}`,
								children: report?.status === "CLOSED" ? "Locked · Day Closed" : report?.status === "REOPENED_CORRECTED" ? "Closed with Authorized Correction" : "Open · Not Yet Closed"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleExport,
									disabled: snapshots.length === 0,
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Export Excel"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => window.print(),
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print Closing"]
								}),
								report?.status !== "CLOSED" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									disabled: activeProducts.length === 0 || negativeBalances.length > 0,
									onClick: () => setConfirmCloseOpen(true),
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarCheck2, { className: "w-4 h-4" }), "Finalize Daily Closing"]
								})
							]
						})]
					}),
					feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), feedback]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFeedback(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700",
						children: errorMsg
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-medium text-slate-500",
								children: "Closing Date"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 sm:mt-1.5 text-sm sm:text-lg font-bold font-mono-num text-slate-900",
								children: formatDisplayDate(selectedDate, dateFormat)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] sm:text-xs text-slate-500 mt-1",
								children: ["Next opening: ", formatDisplayDate(addDays(selectedDate, 1), dateFormat)]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-medium text-slate-500",
								children: "Total Products & Entries"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-1 sm:mt-1.5 text-xl sm:text-2xl font-bold font-mono-num text-slate-900",
								children: activeProducts.length
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] sm:text-xs text-slate-500 mt-1",
								children: [dayTransactions.length, " stock movements on this day"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium text-slate-500",
							children: "Total Stock In / Out"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 sm:mt-1.5 text-xs font-mono-num space-y-1",
							children: unitTotals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-500",
								children: "No units"
							}) : unitTotals.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-slate-700",
									children: [u.unit, ":"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "text-emerald-700",
										children: ["+", u.stockIn]
									}),
									" /",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "text-red-700",
										children: ["-", u.stockOut]
									})
								] })]
							}, u.unit))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-medium text-slate-500",
							children: "Opening → Closing by Unit"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-1 sm:mt-1.5 text-xs font-mono-num space-y-1",
							children: unitTotals.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-slate-500",
								children: "No units"
							}) : unitTotals.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-semibold text-slate-700",
									children: [u.unit, ":"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									u.openingStock,
									" → ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-slate-900",
										children: u.closingStock
									})
								] })]
							}, u.unit))
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-semibold text-slate-900",
							children: "Product-Wise Closing Register"
						}), report && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-slate-500 flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-3.5 h-3.5" }), "Closed register allows authorized corrections via Action"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden md:block overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left border-collapse text-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-b border-slate-200 text-slate-600 bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4",
										children: "Product Name"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4",
										children: "Company"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4",
										children: "Unit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Opening"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Stock In"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Stock Out"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Adjustments"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Closing"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "no-print py-3 px-4 text-right",
										children: "Action"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-slate-100",
								children: snapshots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									colSpan: 9,
									className: "py-8 text-center text-slate-500",
									children: [
										"No active products found for ",
										formatDisplayDate(selectedDate, dateFormat),
										"."
									]
								}) }) : snapshots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-slate-50/70",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 font-semibold text-slate-900",
											children: s.product.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-600",
											children: s.product.company
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 font-mono-num",
											children: s.product.unit
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num",
											children: s.openingStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num text-emerald-700",
											children: s.stockIn
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num text-red-700",
											children: s.stockOut
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num text-amber-700",
											children: s.adjustmentNet > 0 ? `+${s.adjustmentNet}` : s.adjustmentNet
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num font-bold text-slate-900",
											children: s.closingStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "no-print py-2.5 px-4 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setCorrectionTarget(s);
													setCorrectionQty(s.closingStock);
													setCorrectionReason("");
													setErrorMsg(null);
												},
												className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), "Correct"]
											})
										})
									]
								}, s.product.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:hidden divide-y divide-slate-100",
						children: snapshots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-6 text-center text-xs text-slate-500",
							children: [
								"No active products found for ",
								formatDisplayDate(selectedDate, dateFormat),
								"."
							]
						}) : snapshots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
											s.product.unit
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setCorrectionTarget(s);
										setCorrectionQty(s.closingStock);
										setCorrectionReason("");
										setErrorMsg(null);
									},
									className: "no-print inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), "Correct"]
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
										children: "Close"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "font-bold text-slate-900",
										children: s.closingStock
									})] })
								]
							})]
						}, s.product.id))
					})
				]
			}),
			dayDifferences.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-5 space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-semibold text-slate-900 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-4 h-4 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Physical Difference Report (",
						dayDifferences.length,
						")"
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-b border-slate-200 text-slate-500",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pr-3",
									children: "Product"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "System"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "Physical"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3 text-right",
									children: "Difference"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 px-3",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-2 pl-3",
									children: "Reason"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100",
							children: dayDifferences.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pr-3 font-medium",
									children: productsMap.get(d.productId)?.name || d.productId
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-2 px-3 text-right font-mono-num",
									children: [
										d.systemQuantity,
										" ",
										d.unit
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-2 px-3 text-right font-mono-num",
									children: [
										d.physicalQuantity,
										" ",
										d.unit
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-3 text-right font-mono-num font-semibold",
									children: d.difference > 0 ? `+${d.difference}` : d.difference
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 px-3",
									children: d.status
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2 pl-3 text-slate-600",
									children: d.reason || "—"
								})
							] }, d.id))
						})]
					})
				})]
			}),
			confirmCloseOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-slate-900",
							children: "Confirm Daily Closing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setConfirmCloseOpen(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 text-slate-400" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Closing Date: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDisplayDate(selectedDate, dateFormat) })] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Products Locked: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "font-mono-num",
										children: activeProducts.length
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
										"Movements Recorded:",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono-num",
											children: dayTransactions.length
										}),
										" entries"
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-slate-600 pt-1",
										children: [
											"Closing (Opening + In − Out) will lock for ",
											formatDisplayDate(selectedDate, dateFormat),
											" and carry forward automatically into",
											" ",
											formatDisplayDate(addDays(selectedDate, 1), dateFormat),
											" Opening."
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Closing Note (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: FIELD_LIMITS.NOTE_MAX,
								value: closingNote,
								onChange: (e) => setClosingNote(e.target.value),
								placeholder: "Shift sign-off or remarks",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setConfirmCloseOpen(false),
									className: "px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: closingBusy,
									onClick: handleConfirmClose,
									className: "px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
									children: closingBusy ? "Closing Day..." : "Lock & Close Day"
								})]
							})
						]
					})]
				})
			}),
			correctionTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-slate-900",
							children: "Authorized Historical Correction"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCorrectionTarget(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 text-slate-400" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSubmitCorrection,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800",
								children: [
									"Adjusting ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: correctionTarget.product.name }),
									" on",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDisplayDate(selectedDate, dateFormat) }),
									" will recalculate all subsequent opening & closing balances and record an immutable audit trail."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: [
									"New Closing Quantity (",
									correctionTarget.product.unit,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								step: "any",
								value: correctionQty,
								onChange: (e) => setCorrectionQty(Math.max(0, Number(e.target.value))),
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Correction Reason *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: FIELD_LIMITS.NOTE_MAX,
								value: correctionReason,
								onChange: (e) => setCorrectionReason(e.target.value),
								placeholder: "Enter reason for audit log",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setCorrectionTarget(null),
									className: "px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: correctingBusy,
									className: "px-4 py-2 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40",
									children: correctingBusy ? "Recalculating..." : "Confirm Correction"
								})]
							})
						]
					})]
				})
			})
		]
	});
};
export { DailyClosingPage };
