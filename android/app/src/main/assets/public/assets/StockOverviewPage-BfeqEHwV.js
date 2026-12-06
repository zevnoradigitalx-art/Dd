import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { C as RotateCcw, R as History, T as Printer, U as Ellipsis, W as Download, b as Search, g as SlidersHorizontal, i as X, r as require_jsx_runtime, x as ScanBarcode } from "./react-vendor-CHSd4CYz.js";
import { t as BarcodeScannerModal } from "./BarcodeScannerModal--A3C6zAy.js";
import { t as PrintHeader } from "./PrintHeader-CKU20rfX.js";
import { S as computeProductSnapshotForDate, T as groupTotalsByUnit, b as useAuth, g as getTodayDateStr, l as useInventory, p as formatDisplayDate } from "./index-Bn-_e0Q5.js";
import { n as exportStockReportExcel } from "./excel-BB8zx-in.js";
// src/pages/StockOverviewPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var StockOverviewPage = ({ onNavigate }) => {
	const { settings, profile } = useAuth();
	const { products, dailyIndex, transactions, closingReports, applyHistoricalCorrection, submitPhysicalCount } = useInventory();
	const today = getTodayDateStr();
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const [selectedDate, setSelectedDate] = (0, import_react.useState)(today);
	const [search, setSearch] = (0, import_react.useState)("");
	const [statusFilter, setStatusFilter] = (0, import_react.useState)("");
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("");
	const [companyFilter, setCompanyFilter] = (0, import_react.useState)("");
	const [unitFilter, setUnitFilter] = (0, import_react.useState)("");
	const [scannerOpen, setScannerOpen] = (0, import_react.useState)(false);
	const [openMenuId, setOpenMenuId] = (0, import_react.useState)(null);
	const [detailSnap, setDetailSnap] = (0, import_react.useState)(null);
	const [adjustSnap, setAdjustSnap] = (0, import_react.useState)(null);
	const [adjustQty, setAdjustQty] = (0, import_react.useState)(0);
	const [adjustReason, setAdjustReason] = (0, import_react.useState)("");
	const [correctionSnap, setCorrectionSnap] = (0, import_react.useState)(null);
	const [correctionQty, setCorrectionQty] = (0, import_react.useState)(0);
	const [correctionReason, setCorrectionReason] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [actionError, setActionError] = (0, import_react.useState)(null);
	const [actionSuccess, setActionSuccess] = (0, import_react.useState)(null);
	const [page, setPage] = (0, import_react.useState)(1);
	const pageSize = 30;
	const isDateClosed = (0, import_react.useMemo)(() => closingReports.some((r) => r.date === selectedDate && r.status === "CLOSED"), [closingReports, selectedDate]);
	const snapshots = (0, import_react.useMemo)(() => {
		return products.map((p) => computeProductSnapshotForDate(p, selectedDate, dailyIndex));
	}, [
		products,
		selectedDate,
		dailyIndex
	]);
	const categories = (0, import_react.useMemo)(() => Array.from(new Set(products.map((p) => p.category))).sort(), [products]);
	const companies = (0, import_react.useMemo)(() => Array.from(new Set(products.map((p) => p.company))).sort(), [products]);
	const units = (0, import_react.useMemo)(() => Array.from(new Set(products.map((p) => p.unit))).sort(), [products]);
	const filtered = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return snapshots.filter((s) => {
			if (statusFilter && s.status !== statusFilter) return false;
			if (categoryFilter && s.product.category !== categoryFilter) return false;
			if (companyFilter && s.product.company !== companyFilter) return false;
			if (unitFilter && s.product.unit !== unitFilter) return false;
			if (!q) return true;
			return s.product.name.toLowerCase().includes(q) || s.product.barcode && s.product.barcode.toLowerCase().includes(q) || s.product.company.toLowerCase().includes(q) || s.product.category.toLowerCase().includes(q);
		});
	}, [
		snapshots,
		search,
		statusFilter,
		categoryFilter,
		companyFilter,
		unitFilter
	]);
	const unitTotals = (0, import_react.useMemo)(() => groupTotalsByUnit(filtered), [filtered]);
	const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
	const paged = filtered.slice((page - 1) * pageSize, page * pageSize);
	const productHistory = (0, import_react.useMemo)(() => {
		if (!detailSnap) return [];
		return transactions.filter((t) => t.productId === detailSnap.product.id).slice(0, 30);
	}, [detailSnap, transactions]);
	const handlePhysicalAdjustSubmit = async (e) => {
		e.preventDefault();
		if (!adjustSnap) return;
		setActionError(null);
		setSubmitting(true);
		try {
			await submitPhysicalCount({
				productId: adjustSnap.product.id,
				date: selectedDate,
				physicalQuantity: adjustQty,
				reason: adjustReason || "Direct physical adjustment from Stock Overview",
				applyAdjustment: true
			});
			setActionSuccess(`Applied physical adjustment for "${adjustSnap.product.name}" (${adjustQty} ${adjustSnap.product.unit}).`);
			setAdjustSnap(null);
		} catch (err) {
			setActionError(err instanceof Error ? err.message : "Adjustment failed");
		} finally {
			setSubmitting(false);
		}
	};
	const handleHistoricalCorrectionSubmit = async (e) => {
		e.preventDefault();
		if (!correctionSnap) return;
		if (!correctionReason.trim()) {
			setActionError("Please enter a reason for this authorized historical correction.");
			return;
		}
		setActionError(null);
		setSubmitting(true);
		try {
			await applyHistoricalCorrection({
				date: selectedDate,
				productId: correctionSnap.product.id,
				newQuantityForDay: correctionQty,
				mode: "SET_CLOSING",
				reason: correctionReason
			});
			setActionSuccess(`Historical correction applied for "${correctionSnap.product.name}" on ${selectedDate}. Subsequent opening & closing balances recalculated.`);
			setCorrectionSnap(null);
		} catch (err) {
			setActionError(err instanceof Error ? err.message : "Correction failed");
		} finally {
			setSubmitting(false);
		}
	};
	const handleExport = async () => {
		await exportStockReportExcel({
			businessName,
			reportTitle: "Complete Stock Register",
			dateLabel: formatDisplayDate(selectedDate, dateFormat),
			filename: `Stock_Register_${selectedDate}.xlsx`,
			rows: filtered
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 print-container",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHeader, {
				businessName,
				reportTitle: "Stock Overview Register",
				dateRangeLabel: `Register Date: ${formatDisplayDate(selectedDate, dateFormat)}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-xs font-medium text-slate-700",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Register Date:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: selectedDate,
									max: today,
									onChange: (e) => {
										setSelectedDate(e.target.value);
										setPage(1);
									},
									className: "px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono-num"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-medium text-slate-500",
								children: isDateClosed ? "Day Closed (Locked)" : "Open Register"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExport,
								disabled: filtered.length === 0,
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Export Excel"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => window.print(),
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print Register"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: search,
								onChange: (e) => {
									setSearch(e.target.value);
									setPage(1);
								},
								placeholder: "Search register by product name, barcode, company, or category...",
								className: "w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setScannerOpen(true),
							"aria-label": "Scan barcode",
							title: "Scan Barcode",
							className: "min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "w-5 h-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 sm:grid-cols-4 gap-2.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: statusFilter,
								onChange: (e) => {
									setStatusFilter(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Statuses"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Available",
										children: "Available"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Low Stock",
										children: "Low Stock"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "Out of Stock",
										children: "Out of Stock"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: categoryFilter,
								onChange: (e) => {
									setCategoryFilter(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white",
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
								onChange: (e) => {
									setCompanyFilter(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white",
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
								onChange: (e) => {
									setUnitFilter(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "All Units"
								}), units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: u,
									children: u
								}, u))]
							})
						]
					}),
					actionSuccess && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: actionSuccess }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActionSuccess(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: paged.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-10 text-center space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-slate-700",
						children: "No products in register."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onNavigate("products"),
						className: "px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white",
						children: "Manage Products"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden lg:block overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left border-collapse",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Barcode"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Product Name"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Category"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Company"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Unit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3 text-right",
										children: "Opening"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3 text-right",
										children: "Stock In"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3 text-right",
										children: "Stock Out"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3 text-right",
										children: "Balance"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3 text-right",
										children: "Min"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-3",
										children: "Status"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "no-print py-3 px-3 text-right",
										children: "Action"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-slate-100 text-xs",
								children: paged.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-slate-50/70",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-mono-num text-slate-500",
											children: s.product.barcode || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-semibold text-slate-900",
											children: s.product.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-slate-600",
											children: s.product.category
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-slate-600",
											children: s.product.company
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-mono-num font-medium text-slate-700",
											children: s.product.unit
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num text-slate-700",
											children: s.openingStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num text-emerald-700 font-medium",
											children: s.stockIn
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num text-red-700 font-medium",
											children: s.stockOut
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num font-bold text-slate-900",
											children: s.closingStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num text-slate-500",
											children: s.product.minStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-medium",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: s.status === "Out of Stock" ? "text-red-600" : s.status === "Low Stock" ? "text-amber-600" : "text-emerald-700",
												children: s.status
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "no-print py-2.5 px-3 text-right relative",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setOpenMenuId((cur) => cur === s.product.id ? null : s.product.id),
												className: "p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900",
												"aria-label": "Product actions",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, { className: "w-4 h-4" })
											}), openMenuId === s.product.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "fixed inset-0 z-30",
												onClick: () => setOpenMenuId(null)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "absolute right-3 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-40 py-1 text-left",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setDetailSnap(s);
															setOpenMenuId(null);
														},
														className: "w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(History, { className: "w-3.5 h-3.5" }), "Product Details & History"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setAdjustSnap(s);
															setAdjustQty(s.closingStock);
															setAdjustReason("");
															setActionError(null);
															setOpenMenuId(null);
														},
														className: "w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-3.5 h-3.5" }), "Fix / Adjust Stock"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
														type: "button",
														onClick: () => {
															setCorrectionSnap(s);
															setCorrectionQty(s.closingStock);
															setCorrectionReason("");
															setActionError(null);
															setOpenMenuId(null);
														},
														className: "w-full px-3.5 py-2 text-xs text-amber-700 hover:bg-amber-50 flex items-center gap-2",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3.5 h-3.5" }), "Authorized Correction"]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														onClick: () => {
															setOpenMenuId(null);
															onNavigate("products");
														},
														className: "w-full px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50",
														children: "Edit in Catalog"
													})
												]
											})] })]
										})
									]
								}, s.product.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:hidden divide-y divide-slate-100",
						children: paged.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4 space-y-2.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-slate-900 truncate",
											children: s.product.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500",
											children: [
												s.product.company,
												" · ",
												s.product.category
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `text-xs font-semibold whitespace-nowrap ${s.status === "Out of Stock" ? "text-red-600" : s.status === "Low Stock" ? "text-amber-600" : "text-emerald-700"}`,
										children: s.status
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-4 gap-2 bg-slate-50 rounded-lg p-2.5 text-center font-mono-num text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "Open"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-800",
											children: s.openingStock
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "In"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-emerald-700",
											children: s.stockIn
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[10px] text-slate-500",
											children: "Out"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-red-700",
											children: s.stockOut
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[10px] text-slate-500",
											children: [
												"Bal (",
												s.product.unit,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-bold text-slate-900",
											children: s.closingStock
										})] })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "no-print flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setDetailSnap(s),
											className: "px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700",
											children: "History"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setAdjustSnap(s);
												setAdjustQty(s.closingStock);
												setAdjustReason("");
												setActionError(null);
											},
											className: "px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700",
											children: "Adjust"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => {
												setCorrectionSnap(s);
												setCorrectionQty(s.closingStock);
												setCorrectionReason("");
												setActionError(null);
											},
											className: "px-3 py-1.5 rounded-lg border border-amber-200 text-xs font-medium text-amber-700",
											children: "Correct Day"
										})
									]
								})
							]
						}, s.product.id))
					}),
					totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "no-print px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Page ",
							page,
							" of ",
							totalPages,
							" (",
							filtered.length,
							" rows)"
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: page <= 1,
								onClick: () => setPage((p) => p - 1),
								className: "px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40",
								children: "Previous"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: page >= totalPages,
								onClick: () => setPage((p) => p + 1),
								className: "px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40",
								children: "Next"
							})]
						})]
					})
				] })
			}),
			unitTotals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-semibold text-slate-700 mb-3",
						children: "Register Totals Grouped by Unit (Units Never Mixed)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
										children: "Opening Total"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 px-3 text-right",
										children: "Stock In Total"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 px-3 text-right",
										children: "Stock Out Total"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-2 pl-3 text-right",
										children: "Closing Total"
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
										className: "py-2 px-3 text-right text-slate-600",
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
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
					})
				]
			}),
			detailSnap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-2xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-slate-900",
							children: detailSnap.product.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500",
							children: [
								detailSnap.product.company,
								" · ",
								detailSnap.product.category,
								" · Barcode:",
								" ",
								detailSnap.product.barcode || "None"
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setDetailSnap(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 text-slate-400" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-4 gap-3 text-center bg-slate-50 rounded-lg p-3 font-mono-num text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Opening"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-base font-bold",
										children: detailSnap.openingStock
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Stock In"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-base font-bold text-emerald-700",
										children: detailSnap.stockIn
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-slate-500",
										children: "Stock Out"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-base font-bold text-red-700",
										children: detailSnap.stockOut
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-slate-500",
										children: [
											"Balance (",
											detailSnap.product.unit,
											")"
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "text-base font-bold text-slate-900",
										children: detailSnap.closingStock
									})] })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
								className: "text-xs font-semibold text-slate-700",
								children: "Recent Stock Movements"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-h-64 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100",
								children: productHistory.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "p-4 text-xs text-slate-500 text-center",
									children: "No transactions recorded yet."
								}) : productHistory.map((tx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "px-3.5 py-2.5 flex items-center justify-between text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-mono-num text-slate-700",
											children: [
												formatDisplayDate(tx.date, dateFormat),
												" ",
												tx.time
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-400 mx-1.5",
											children: "·"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-slate-900",
											children: tx.type
										}),
										tx.note && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-slate-500 ml-2",
											children: [
												"(",
												tx.note,
												")"
											]
										})
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num font-semibold text-slate-900",
										children: [
											tx.quantity,
											" ",
											tx.unit,
											" (",
											tx.previousBalance,
											" → ",
											tx.newBalance,
											")"
										]
									})]
								}, tx.id))
							})
						]
					})]
				})
			}),
			adjustSnap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-slate-900",
							children: "Fix / Adjust Stock Balance"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setAdjustSnap(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 text-slate-400" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handlePhysicalAdjustSubmit,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600",
								children: [
									"Product: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-slate-900",
										children: adjustSnap.product.name
									}),
									" · System Balance: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "font-mono-num",
										children: [
											adjustSnap.closingStock,
											" ",
											adjustSnap.product.unit
										]
									})
								]
							}),
							actionError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700",
								children: actionError
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: [
									"Actual Physical Quantity (",
									adjustSnap.product.unit,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								step: "any",
								value: adjustQty,
								onChange: (e) => setAdjustQty(Math.max(0, Number(e.target.value))),
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Adjustment Reason *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: adjustReason,
								onChange: (e) => setAdjustReason(e.target.value),
								placeholder: "e.g. Damaged stock or shelf recount",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setAdjustSnap(null),
									className: "px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: submitting,
									className: "px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
									children: submitting ? "Applying..." : "Confirm Adjustment"
								})]
							})
						]
					})]
				})
			}),
			correctionSnap && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
							onClick: () => setCorrectionSnap(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 text-slate-400" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleHistoricalCorrectionSubmit,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800",
								children: [
									"Editing ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDisplayDate(selectedDate, dateFormat) }),
									" for",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: correctionSnap.product.name }),
									" will automatically recalculate all subsequent daily opening & closing balances while preserving the original audit log."
								]
							}),
							actionError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700",
								children: actionError
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-medium text-slate-700 mb-1",
									children: [
										"Corrected Closing Balance for ",
										selectedDate,
										" (",
										correctionSnap.product.unit,
										")"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									step: "any",
									value: correctionQty,
									onChange: (e) => setCorrectionQty(Math.max(0, Number(e.target.value))),
									className: "w-full px-3 py-2 rounded-lg border border-slate-300 font-mono-num text-sm"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] text-slate-500 mt-1",
									children: [
										"Previous recorded closing: ",
										correctionSnap.closingStock,
										" ",
										correctionSnap.product.unit
									]
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Audit Reason (Required) *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: correctionReason,
								onChange: (e) => setCorrectionReason(e.target.value),
								placeholder: "Explain why historical balance is being corrected",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2 pt-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setCorrectionSnap(null),
									className: "px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: submitting,
									className: "px-4 py-2 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40",
									children: submitting ? "Recalculating..." : "Confirm & Recalculate"
								})]
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarcodeScannerModal, {
				isOpen: scannerOpen,
				onClose: () => setScannerOpen(false),
				onDetected: (code) => {
					setSearch(code);
					setPage(1);
				}
			})
		]
	});
};
export { StockOverviewPage };
