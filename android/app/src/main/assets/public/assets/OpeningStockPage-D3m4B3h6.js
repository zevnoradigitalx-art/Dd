import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { G as CircleCheck, M as Lock, S as Save, T as Printer, W as Download, b as Search, i as X, r as require_jsx_runtime, x as ScanBarcode } from "./react-vendor-CHSd4CYz.js";
import { t as BarcodeScannerModal } from "./BarcodeScannerModal--A3C6zAy.js";
import { t as PrintHeader } from "./PrintHeader-CKU20rfX.js";
import { S as computeProductSnapshotForDate, T as groupTotalsByUnit, b as useAuth, g as getTodayDateStr, l as useInventory, p as formatDisplayDate } from "./index-Bn-_e0Q5.js";
import { n as exportStockReportExcel } from "./excel-BB8zx-in.js";
// src/pages/OpeningStockPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var OpeningStockPage = ({ onNavigate }) => {
	const { settings, profile } = useAuth();
	const { products, dailyIndex, closingReports, setOpeningStocksBatch } = useInventory();
	const today = getTodayDateStr();
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const [selectedDate, setSelectedDate] = (0, import_react.useState)(today);
	const [search, setSearch] = (0, import_react.useState)("");
	const [scannerOpen, setScannerOpen] = (0, import_react.useState)(false);
	const [draftOpenings, setDraftOpenings] = (0, import_react.useState)({});
	const [reason, setReason] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const isClosedDay = (0, import_react.useMemo)(() => closingReports.some((r) => r.date === selectedDate && r.status === "CLOSED"), [closingReports, selectedDate]);
	const snapshots = (0, import_react.useMemo)(() => products.map((p) => computeProductSnapshotForDate(p, selectedDate, dailyIndex)), [
		products,
		selectedDate,
		dailyIndex
	]);
	const filteredSnapshots = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		if (!q) return snapshots;
		return snapshots.filter((s) => s.product.name.toLowerCase().includes(q) || s.product.barcode && s.product.barcode.toLowerCase().includes(q) || s.product.company.toLowerCase().includes(q) || s.product.category.toLowerCase().includes(q));
	}, [snapshots, search]);
	const pendingChanges = (0, import_react.useMemo)(() => {
		const changes = [];
		for (const snap of snapshots) {
			const raw = draftOpenings[snap.product.id];
			if (raw === void 0 || raw === "") continue;
			const num = Number(raw);
			if (Number.isFinite(num) && num >= 0 && num !== snap.openingStock) changes.push({
				productId: snap.product.id,
				openingStock: num
			});
		}
		return changes;
	}, [snapshots, draftOpenings]);
	const previewSnapshots = (0, import_react.useMemo)(() => {
		return filteredSnapshots.map((s) => {
			const raw = draftOpenings[s.product.id];
			const hasEdit = raw !== void 0 && raw !== "";
			const opening = hasEdit ? Math.max(0, Number(raw) || 0) : s.openingStock;
			const closing = Math.max(0, opening + s.stockIn - s.stockOut + s.adjustmentNet);
			return {
				...s,
				openingStock: opening,
				closingStock: closing,
				isEdited: hasEdit && opening !== s.openingStock
			};
		});
	}, [filteredSnapshots, draftOpenings]);
	const unitTotals = (0, import_react.useMemo)(() => groupTotalsByUnit(previewSnapshots), [previewSnapshots]);
	const handleSaveAll = async () => {
		if (saving || pendingChanges.length === 0 || isClosedDay) return;
		setErrorMsg(null);
		setFeedback(null);
		setSaving(true);
		try {
			await setOpeningStocksBatch(selectedDate, pendingChanges.map((c) => ({
				...c,
				reason: reason.trim() || "Opening stock entry"
			})));
			setFeedback(`Saved Opening Stock for ${pendingChanges.length} ${pendingChanges.length === 1 ? "product" : "products"} on ${formatDisplayDate(selectedDate, dateFormat)}. Closing = Opening + In − Out updated.`);
			setDraftOpenings({});
			setReason("");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Failed to save opening stock");
		} finally {
			setSaving(false);
		}
	};
	const handleExport = async () => {
		await exportStockReportExcel({
			businessName,
			reportTitle: "Opening & Closing Stock Sheet",
			dateLabel: formatDisplayDate(selectedDate, dateFormat),
			filename: `Opening_Stock_${selectedDate}.xlsx`,
			rows: previewSnapshots
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-20 lg:pb-6 print-container",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintHeader, {
				businessName,
				reportTitle: "Opening Stock Register",
				dateRangeLabel: `Date: ${formatDisplayDate(selectedDate, dateFormat)}`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold text-slate-900",
							children: "Opening Stock Entry"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500",
							children: [
								"Formula: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-700",
									children: "Closing = Opening + Stock In − Stock Out"
								}),
								". Once closed, Closing automatically carries into the next day's Opening."
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: selectedDate,
									max: today,
									onChange: (e) => {
										setSelectedDate(e.target.value);
										setDraftOpenings({});
									},
									className: "px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: handleExport,
									disabled: previewSnapshots.length === 0,
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Export Excel"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => window.print(),
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "w-3.5 h-3.5" }), "Print A4"]
								})
							]
						})]
					}),
					isClosedDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDisplayDate(selectedDate, dateFormat) }),
								" is closed. Opening is locked from previous Closing. Use ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Action → Correct" }),
								" in Stock Overview or Daily Closing to fix any mistake."
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("stock-overview"),
							className: "font-semibold underline",
							children: "Go to Stock Overview"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-12 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-7 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: search,
									onChange: (e) => setSearch(e.target.value),
									placeholder: "Search product by name, barcode, or company...",
									className: "w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setScannerOpen(true),
								"aria-label": "Scan barcode",
								className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "w-5 h-5" })
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "md:col-span-5 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: reason,
								onChange: (e) => setReason(e.target.value),
								placeholder: "Optional note (e.g. Initial godown stock)",
								disabled: isClosedDay,
								className: "flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs disabled:bg-slate-50"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: saving || pendingChanges.length === 0 || isClosedDay,
								onClick: handleSaveAll,
								className: "hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), saving ? "Saving..." : `Save Opening (${pendingChanges.length})`]
							})]
						})]
					}),
					feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), feedback]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFeedback(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700",
						children: errorMsg
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: previewSnapshots.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-10 text-center space-y-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-slate-700",
						children: "No saved products found."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onNavigate("products"),
						className: "px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white",
						children: "Add Products First"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "hidden md:block overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full text-left border-collapse text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "bg-slate-50 border-b border-slate-200 font-semibold text-slate-600",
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
									children: "Opening Stock"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 text-right",
									children: "+ Stock In"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 text-right",
									children: "− Stock Out"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "py-3 px-4 text-right",
									children: "= Closing"
								})
							]
						}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
							className: "divide-y divide-slate-100",
							children: previewSnapshots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: s.isEdited ? "bg-blue-50/50" : "hover:bg-slate-50/70",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2.5 px-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-semibold text-slate-900",
											children: s.product.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "text-[11px] text-slate-500",
											children: [s.product.category, s.product.barcode ? ` · ${s.product.barcode}` : ""]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2.5 px-4 text-slate-600",
										children: s.product.company
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2.5 px-4 font-mono-num font-medium text-slate-700",
										children: s.product.unit
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "py-2.5 px-4 text-right",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											min: 0,
											step: "any",
											disabled: isClosedDay,
											value: draftOpenings[s.product.id] ?? String(s.openingStock),
											onFocus: (e) => e.target.select(),
											onChange: (e) => setDraftOpenings((prev) => ({
												...prev,
												[s.product.id]: e.target.value
											})),
											className: "w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-right font-mono-num font-semibold text-slate-900 bg-white disabled:bg-slate-100"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2.5 px-4 text-right font-mono-num text-emerald-700",
										children: ["+", s.stockIn]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2.5 px-4 text-right font-mono-num text-red-700",
										children: ["−", s.stockOut]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "py-2.5 px-4 text-right font-mono-num font-bold text-slate-900",
										children: [
											s.closingStock,
											" ",
											s.product.unit
										]
									})
								]
							}, s.product.id))
						})]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:hidden divide-y divide-slate-100",
					children: previewSnapshots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `p-3.5 space-y-2.5 ${s.isEdited ? "bg-blue-50/50" : ""}`,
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
										s.product.category
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-mono-num text-xs font-bold text-slate-900 whitespace-nowrap",
								children: [
									"Close: ",
									s.closingStock,
									" ",
									s.product.unit
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-3 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2 font-mono-num text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-emerald-700",
										children: [
											"+",
											s.stockIn,
											" In"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-slate-300",
										children: "|"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-red-700",
										children: [
											"−",
											s.stockOut,
											" Out"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1.5 text-xs font-medium text-slate-600",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									step: "any",
									disabled: isClosedDay,
									value: draftOpenings[s.product.id] ?? String(s.openingStock),
									onFocus: (e) => e.target.select(),
									onChange: (e) => setDraftOpenings((prev) => ({
										...prev,
										[s.product.id]: e.target.value
									})),
									className: "w-20 px-2 py-1.5 rounded-lg border border-slate-300 text-right font-mono-num font-semibold text-slate-900 bg-white disabled:bg-slate-100"
								})]
							})]
						})]
					}, s.product.id))
				})] })
			}),
			unitTotals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-4 sm:p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-xs font-semibold text-slate-700 mb-3",
					children: "Opening & Closing Totals by Unit"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-num text-xs",
					children: unitTotals.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg bg-slate-50 border border-slate-200 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-slate-700",
								children: u.unit
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 text-slate-600",
								children: ["Open: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-900",
									children: u.openingStock
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "text-slate-600",
								children: ["Close: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-900",
									children: u.closingStock
								})]
							})
						]
					}, u.unit))
				})]
			}),
			!isClosedDay && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 py-2.5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					disabled: saving || pendingChanges.length === 0,
					onClick: handleSaveAll,
					className: "w-full h-11 rounded-xl bg-blue-600 text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "w-4 h-4" }), saving ? "Saving Opening Stock..." : `Save Opening Stock (${pendingChanges.length} updated)`]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarcodeScannerModal, {
				isOpen: scannerOpen,
				onClose: () => setScannerOpen(false),
				onDetected: (code) => setSearch(code)
			})
		]
	});
};
export { OpeningStockPage };
