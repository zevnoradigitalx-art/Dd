import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { C as RotateCcw, T as Printer, W as Download, b as Search, i as X, r as require_jsx_runtime } from "./react-vendor-CHSd4CYz.js";
import { t as PrintHeader } from "./PrintHeader-CKU20rfX.js";
import { b as useAuth, g as getTodayDateStr, h as getStartOfWeekStr, k as FIELD_LIMITS, l as useInventory, p as formatDisplayDate } from "./index-Bn-_e0Q5.js";
import { r as exportTransactionListExcel } from "./excel-BB8zx-in.js";
// src/pages/StockHistoryPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var StockHistoryPage = () => {
	const { user, settings, profile } = useAuth();
	const { products, transactions, auditLogs, applyHistoricalCorrection } = useInventory();
	const today = getTodayDateStr();
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const [tab, setTab] = (0, import_react.useState)("movements");
	const [search, setSearch] = (0, import_react.useState)("");
	const [typeFilter, setTypeFilter] = (0, import_react.useState)("");
	const [startDate, setStartDate] = (0, import_react.useState)(getStartOfWeekStr(today));
	const [endDate, setEndDate] = (0, import_react.useState)(today);
	const [page, setPage] = (0, import_react.useState)(1);
	const pageSize = 40;
	const [reverseTarget, setReverseTarget] = (0, import_react.useState)(null);
	const [reverseReason, setReverseReason] = (0, import_react.useState)("");
	const [reversing, setReversing] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const productsMap = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		products.forEach((p) => m.set(p.id, p));
		return m;
	}, [products]);
	const filteredTransactions = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return transactions.filter((tx) => {
			if (startDate && tx.date < startDate) return false;
			if (endDate && tx.date > endDate) return false;
			if (typeFilter && tx.type !== typeFilter) return false;
			if (!q) return true;
			const prod = productsMap.get(tx.productId);
			return (prod?.name.toLowerCase().includes(q) ?? false) || (prod?.barcode?.toLowerCase().includes(q) ?? false) || (tx.reference?.toLowerCase().includes(q) ?? false) || (tx.note?.toLowerCase().includes(q) ?? false);
		});
	}, [
		transactions,
		startDate,
		endDate,
		typeFilter,
		search,
		productsMap
	]);
	const filteredLogs = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return auditLogs.filter((l) => {
			if (startDate && l.date < startDate) return false;
			if (endDate && l.date > endDate) return false;
			if (!q) return true;
			return l.summary.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.entityType.toLowerCase().includes(q);
		});
	}, [
		auditLogs,
		startDate,
		endDate,
		search
	]);
	const totalPages = Math.max(1, Math.ceil((tab === "movements" ? filteredTransactions : filteredLogs).length / pageSize));
	const pagedTx = filteredTransactions.slice((page - 1) * pageSize, page * pageSize);
	const pagedLogs = filteredLogs.slice((page - 1) * pageSize, page * pageSize);
	const handleConfirmReverse = async (e) => {
		e.preventDefault();
		if (!reverseTarget || !reverseReason.trim()) return;
		setErrorMsg(null);
		setReversing(true);
		try {
			await applyHistoricalCorrection({
				date: reverseTarget.date,
				productId: reverseTarget.productId,
				newQuantityForDay: 0,
				mode: "REVERSE_TRANSACTION",
				transactionId: reverseTarget.id,
				reason: reverseReason
			});
			setFeedback(`Transaction ${reverseTarget.reference || reverseTarget.id} reversed and subsequent daily balances recalculated.`);
			setReverseTarget(null);
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Failed to reverse transaction");
		} finally {
			setReversing(false);
		}
	};
	const handleExport = async () => {
		await exportTransactionListExcel({
			businessName,
			reportTitle: "Stock History & Movement Ledger",
			dateLabel: `${formatDisplayDate(startDate, dateFormat)} – ${formatDisplayDate(endDate, dateFormat)}`,
			filename: `Stock_History_${startDate}_to_${endDate}.xlsx`,
			transactions: filteredTransactions,
			productsMap
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 print-container",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHeader, {
				businessName,
				reportTitle: "Stock History & Audit Ledger",
				dateRangeLabel: `${formatDisplayDate(startDate, dateFormat)} – ${formatDisplayDate(endDate, dateFormat)}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1 p-1 bg-slate-100 rounded-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setTab("movements");
									setPage(1);
								},
								className: `px-3 py-1.5 text-xs font-medium rounded-md ${tab === "movements" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`,
								children: [
									"Stock Movements (",
									filteredTransactions.length,
									")"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => {
									setTab("audit");
									setPage(1);
								},
								className: `px-3 py-1.5 text-xs font-medium rounded-md ${tab === "audit" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"}`,
								children: [
									"Audit Log (",
									filteredLogs.length,
									")"
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: handleExport,
								disabled: filteredTransactions.length === 0,
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Export Excel"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => window.print(),
								className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print History"]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "lg:col-span-2 relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: search,
									onChange: (e) => {
										setSearch(e.target.value);
										setPage(1);
									},
									placeholder: "Search product, reference, or note...",
									className: "w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-xs"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: startDate,
								onChange: (e) => {
									setStartDate(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: endDate,
								onChange: (e) => {
									setEndDate(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono-num"
							}),
							tab === "movements" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: typeFilter,
								onChange: (e) => {
									setTypeFilter(e.target.value);
									setPage(1);
								},
								className: "px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Types"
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
					}),
					feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFeedback(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: [tab === "movements" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-slate-50 border-b border-slate-200 font-semibold text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3",
									children: "Date & Time"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3",
									children: "Product"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3",
									children: "Type"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3 text-right",
									children: "Qty"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3",
									children: "Unit"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3 text-right",
									children: "Prev Bal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3 text-right",
									children: "New Bal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-3",
									children: "User / Ref"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "no-print py-3 px-3 text-right",
									children: "Action"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100",
							children: pagedTx.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 9,
								className: "py-8 text-center text-slate-500",
								children: "No stock movements found for this range."
							}) }) : pagedTx.map((tx) => {
								const prod = productsMap.get(tx.productId);
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: tx.isReversed ? "opacity-55 bg-slate-50 line-through" : "hover:bg-slate-50/70",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-2.5 px-3 font-mono-num whitespace-nowrap",
											children: [
												formatDisplayDate(tx.date, dateFormat),
												" · ",
												tx.time
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-medium text-slate-900",
											children: prod?.name || tx.productId
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-semibold",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: tx.type === "IN" ? "text-emerald-700" : tx.type === "OUT" ? "text-red-700" : "text-amber-700",
												children: tx.type
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num font-semibold",
											children: tx.quantity
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 font-mono-num",
											children: tx.unit
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num text-slate-500",
											children: tx.previousBalance
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-3 text-right font-mono-num font-semibold text-slate-900",
											children: tx.newBalance
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "py-2.5 px-3 text-slate-600 max-w-xs truncate",
											children: [
												user?.displayName || "Owner",
												" · ",
												tx.reference || tx.id.slice(0, 8),
												tx.note ? ` · ${tx.note}` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "no-print py-2.5 px-3 text-right",
											children: !tx.isReversed && (tx.type === "IN" || tx.type === "OUT") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												onClick: () => {
													setReverseTarget(tx);
													setReverseReason("");
													setErrorMsg(null);
												},
												className: "inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-100",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), "Reverse"]
											}) : tx.isReversed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[11px] text-slate-400",
												children: "Reversed"
											}) : "—"
										})
									]
								}, tx.id);
							})
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden divide-y divide-slate-100",
					children: pagedTx.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-6 text-center text-xs text-slate-500",
						children: "No stock movements found for this range."
					}) : pagedTx.map((tx) => {
						const prod = productsMap.get(tx.productId);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: `p-3.5 space-y-1.5 ${tx.isReversed ? "opacity-55 bg-slate-50 line-through" : ""}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-slate-900 truncate",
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
									className: `text-xs font-mono-num font-bold whitespace-nowrap ${tx.type === "IN" ? "text-emerald-700" : tx.type === "OUT" ? "text-red-700" : "text-amber-700"}`,
									children: [
										tx.type,
										" ",
										tx.quantity,
										" ",
										tx.unit
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 pt-1 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-slate-600",
									children: [
										"Bal: ",
										tx.previousBalance,
										" → ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-slate-900",
											children: tx.newBalance
										})
									]
								}), !tx.isReversed && (tx.type === "IN" || tx.type === "OUT") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										setReverseTarget(tx);
										setReverseReason("");
										setErrorMsg(null);
									},
									className: "no-print inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-200 text-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "w-3 h-3" }), "Reverse"]
								})]
							})]
						}, tx.id);
					})
				})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-slate-50 border-b border-slate-200 font-semibold text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4",
									children: "Entity"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4",
									children: "Action"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4",
									children: "Summary"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100",
							children: pagedLogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								colSpan: 4,
								className: "py-8 text-center text-slate-500",
								children: "No audit logs found."
							}) }) : pagedLogs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 px-4 font-mono-num whitespace-nowrap",
									children: formatDisplayDate(l.date, dateFormat)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 px-4 font-medium text-slate-700",
									children: l.entityType
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 px-4 font-mono-num text-slate-900",
									children: l.action
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "py-2.5 px-4 text-slate-600",
									children: l.summary
								})
							] }, l.id))
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden divide-y divide-slate-100",
					children: pagedLogs.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-6 text-center text-xs text-slate-500",
						children: "No audit logs found."
					}) : pagedLogs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3.5 space-y-1 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num font-semibold text-slate-900",
								children: l.action
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-mono-num text-[11px] text-slate-500",
								children: formatDisplayDate(l.date, dateFormat)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-slate-600",
							children: l.summary
						})]
					}, l.id))
				})] }), totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Page ",
						page,
						" of ",
						totalPages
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
				})]
			}),
			reverseTarget && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-slate-900",
							children: "Confirm Reversible Correction"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setReverseTarget(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5 text-slate-400" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleConfirmReverse,
						className: "p-5 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800",
								children: [
									"This will mark transaction",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
										reverseTarget.type,
										" ",
										reverseTarget.quantity,
										" ",
										reverseTarget.unit
									] }),
									" ",
									"on ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDisplayDate(reverseTarget.date, dateFormat) }),
									" as reversed, preserve the original entry, and recalculate all subsequent opening & closing balances."
								]
							}),
							errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700",
								children: errorMsg
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Reason for Reversal *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: FIELD_LIMITS.NOTE_MAX,
								value: reverseReason,
								onChange: (e) => setReverseReason(e.target.value),
								placeholder: "e.g. Wrong quantity entered on delivery challan",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setReverseTarget(null),
									className: "px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: reversing,
									className: "px-4 py-2 rounded-lg bg-amber-600 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-40",
									children: reversing ? "Reversing..." : "Reverse & Recalculate"
								})]
							})
						]
					})]
				})
			})
		]
	});
};
export { StockHistoryPage };
