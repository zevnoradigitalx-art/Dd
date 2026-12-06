import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { E as Plus, G as CircleCheck, _ as ShoppingCart, b as Search, i as X, k as Minus, r as require_jsx_runtime, u as Trash2, x as ScanBarcode } from "./react-vendor-CHSd4CYz.js";
import { t as BarcodeScannerModal } from "./BarcodeScannerModal--A3C6zAy.js";
import { b as useAuth, g as getTodayDateStr, k as FIELD_LIMITS, l as useInventory, p as formatDisplayDate } from "./index-Bn-_e0Q5.js";
// src/components/QuantityStepper.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var QuantityStepper = ({ value, unit, onChange, min = 0, max, disabled = false }) => {
	const clamp = (val) => {
		if (!Number.isFinite(val) || val < min) return min;
		if (max !== void 0 && val > max) return max;
		return val;
	};
	const handleDecrement = () => {
		if (disabled) return;
		onChange(clamp(value - 1));
	};
	const handleIncrement = () => {
		if (disabled) return;
		onChange(clamp(value + 1));
	};
	const handleInputChange = (e) => {
		if (disabled) return;
		const raw = e.target.value;
		if (raw === "") {
			onChange(min);
			return;
		}
		const parsed = Number(raw);
		if (!Number.isNaN(parsed)) onChange(clamp(parsed));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "inline-flex items-center gap-1.5 sm:gap-2 min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "inline-flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleDecrement,
					disabled: disabled || value <= min,
					"aria-label": "Decrease quantity",
					className: "min-h-[44px] min-w-[42px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border-r border-slate-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "w-4 h-4" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					inputMode: "decimal",
					min,
					max,
					step: "any",
					value,
					disabled,
					onChange: handleInputChange,
					onFocus: (e) => e.target.select(),
					"aria-label": "Quantity",
					className: "w-12 sm:w-14 text-center font-mono-num text-sm font-semibold text-slate-900 bg-transparent focus:outline-none py-1.5 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: handleIncrement,
					disabled: disabled || max !== void 0 && value >= max,
					"aria-label": "Increase quantity",
					className: "min-h-[44px] min-w-[42px] sm:min-h-[38px] sm:min-w-[38px] flex items-center justify-center text-slate-700 hover:bg-slate-100 active:bg-slate-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border-l border-slate-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" })
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-[11px] sm:text-xs font-medium text-slate-500 whitespace-nowrap",
			children: unit
		})]
	});
};
// src/pages/StockMovementPage.tsx
var StockMovementPage = ({ mode, onNavigate }) => {
	const { settings } = useAuth();
	const { products, closingReports, submitStockBatch } = useInventory();
	const today = getTodayDateStr();
	const dateFormat = settings?.dateFormat || "DD MMM YYYY";
	const [date, setDate] = (0, import_react.useState)(today);
	const [search, setSearch] = (0, import_react.useState)("");
	const [scannerOpen, setScannerOpen] = (0, import_react.useState)(false);
	const [draftQty, setDraftQty] = (0, import_react.useState)({});
	const [cart, setCart] = (0, import_react.useState)([]);
	const [note, setNote] = (0, import_react.useState)("");
	const [reference, setReference] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [errorMsg, setErrorMsg] = (0, import_react.useState)(null);
	const [successMsg, setSuccessMsg] = (0, import_react.useState)(null);
	const [scannedMatch, setScannedMatch] = (0, import_react.useState)(null);
	const isClosedDay = (0, import_react.useMemo)(() => closingReports.some((r) => r.date === date && r.status === "CLOSED"), [closingReports, date]);
	const filteredProducts = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		if (!q) return products;
		return products.filter((p) => p.name.toLowerCase().includes(q) || p.barcode && p.barcode.toLowerCase().includes(q) || p.company.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
	}, [products, search]);
	const getDraftQty = (p) => {
		const val = draftQty[p.id];
		if (val !== void 0) return val;
		return mode === "OUT" && p.currentStock <= 0 ? 0 : 1;
	};
	const setProductDraftQty = (productId, val) => {
		setDraftQty((prev) => ({
			...prev,
			[productId]: val
		}));
	};
	const handleAddToCart = (product) => {
		setErrorMsg(null);
		const qty = getDraftQty(product);
		if (qty <= 0) {
			setErrorMsg(`Enter a quantity greater than 0 for "${product.name}".`);
			return;
		}
		const combinedQty = (cart.find((c) => c.product.id === product.id)?.quantity || 0) + qty;
		if (mode === "OUT") {
			if (product.currentStock <= 0) {
				setErrorMsg(`"${product.name}" has zero available stock and cannot be issued.`);
				return;
			}
			if (combinedQty > product.currentStock) {
				setErrorMsg(`Cannot issue ${combinedQty} ${product.unit} of "${product.name}". Available stock is ${product.currentStock} ${product.unit}.`);
				return;
			}
		}
		setCart((prev) => {
			const idx = prev.findIndex((c) => c.product.id === product.id);
			if (idx >= 0) return prev.map((c, i) => i === idx ? {
				...c,
				quantity: c.quantity + qty
			} : c);
			return [...prev, {
				product,
				quantity: qty
			}];
		});
		setDraftQty((prev) => ({
			...prev,
			[product.id]: 1
		}));
		setScannedMatch(null);
	};
	const handleUpdateCartQty = (productId, nextQty) => {
		if (nextQty <= 0) {
			setCart((prev) => prev.filter((c) => c.product.id !== productId));
			return;
		}
		setCart((prev) => prev.map((c) => {
			if (c.product.id !== productId) return c;
			const clamped = mode === "OUT" ? Math.min(nextQty, c.product.currentStock) : nextQty;
			return {
				...c,
				quantity: clamped
			};
		}));
	};
	const handleRemoveFromCart = (productId) => {
		setCart((prev) => prev.filter((c) => c.product.id !== productId));
	};
	const handleBarcodeDetected = (code) => {
		setErrorMsg(null);
		setSearch(code);
		const found = products.find((p) => p.barcode && p.barcode.trim().toLowerCase() === code.trim().toLowerCase());
		if (found) {
			setScannedMatch(found);
			if (mode === "OUT" && found.currentStock <= 0) setErrorMsg(`Scanned "${found.name}" has zero stock and cannot be issued.`);
		} else {
			setScannedMatch(null);
			setErrorMsg(`No saved product matched barcode "${code}".`);
		}
	};
	const handleSaveBatch = async () => {
		if (submitting || cart.length === 0) return;
		setErrorMsg(null);
		setSuccessMsg(null);
		setSubmitting(true);
		try {
			const batchId = await submitStockBatch({
				type: mode,
				items: cart,
				date,
				note,
				reference
			});
			setSuccessMsg(`${mode === "IN" ? "Stock In" : "Stock Out"} saved (${cart.length} products, Ref: ${batchId.slice(0, 12).toUpperCase()}) on ${formatDisplayDate(date, dateFormat)}.`);
			setCart([]);
			setNote("");
			setReference("");
		} catch (err) {
			setErrorMsg(err instanceof Error ? err.message : "Failed to save stock batch");
		} finally {
			setSubmitting(false);
		}
	};
	const cartUnitTotals = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const item of cart) map.set(item.product.unit, (map.get(item.product.unit) || 0) + item.quantity);
		return Array.from(map.entries());
	}, [cart]);
	const titleLabel = mode === "IN" ? "Stock In" : "Stock Out";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 sm:space-y-6 pb-24 lg:pb-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 space-y-3.5 sm:space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-semibold text-slate-900",
								children: mode === "IN" ? "Record Stock Inward" : "Record Stock Outward"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: mode === "IN" ? "Search or scan saved products, set quantities, and save once." : "Issue available stock. Zero-stock and over-issue quantities are blocked automatically."
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-xs font-medium text-slate-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Entry Date:" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								value: date,
								max: today,
								onChange: (e) => setDate(e.target.value),
								className: "px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs min-w-0"
							})]
						})]
					}),
					isClosedDay && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800",
						children: [
							"Day ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatDisplayDate(date, dateFormat) }),
							" is closed and locked. Select an open date or use Authorized Historical Correction in Stock Overview."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: search,
									onChange: (e) => {
										setSearch(e.target.value);
										setScannedMatch(null);
									},
									placeholder: "Search saved product by name, barcode, or company...",
									className: "w-full pl-11 pr-10 py-3.5 rounded-xl border border-slate-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
								}),
								search && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setSearch("");
										setScannedMatch(null);
									},
									"aria-label": "Clear search",
									className: "absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setScannerOpen(true),
							"aria-label": "Scan barcode",
							title: "Scan Barcode",
							className: "min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "w-5 h-5" })
						})]
					}),
					scannedMatch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-blue-700",
								children: "Barcode Matched"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-slate-900",
								children: scannedMatch.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600",
								children: [
									scannedMatch.company,
									" · Available:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "font-mono-num",
										children: [
											scannedMatch.currentStock,
											" ",
											scannedMatch.unit
										]
									})
								]
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantityStepper, {
								value: getDraftQty(scannedMatch),
								unit: scannedMatch.unit,
								min: 0,
								max: mode === "OUT" ? scannedMatch.currentStock : void 0,
								disabled: isClosedDay || mode === "OUT" && scannedMatch.currentStock <= 0,
								onChange: (val) => setProductDraftQty(scannedMatch.id, val)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: isClosedDay || mode === "OUT" && scannedMatch.currentStock <= 0 || getDraftQty(scannedMatch) <= 0,
								onClick: () => handleAddToCart(scannedMatch),
								className: "min-h-[44px] px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
								children: "Add to Cart"
							})]
						})]
					}),
					errorMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: errorMsg }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setErrorMsg(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					}),
					successMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4 shrink-0" }), successMsg]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setSuccessMsg(null),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-semibold text-slate-700",
							children: [
								"Saved Products (",
								filteredProducts.length,
								")"
							]
						}), products.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onNavigate("products"),
							className: "text-xs font-medium text-blue-600 hover:text-blue-700",
							children: "Add Products First"
						})]
					}), filteredProducts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "p-8 text-center text-xs text-slate-500",
						children: "No saved products found. Add products in Product Management first."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-slate-100 max-h-[640px] overflow-y-auto",
						children: filteredProducts.map((p) => {
							const isZeroOut = mode === "OUT" && p.currentStock <= 0;
							const qty = getDraftQty(p);
							const inCart = cart.find((c) => c.product.id === p.id);
							const remainingAvail = mode === "OUT" ? Math.max(0, p.currentStock - (inCart?.quantity || 0)) : void 0;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isZeroOut ? "bg-slate-50/70 opacity-75" : "hover:bg-slate-50/50"}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-semibold text-slate-900 truncate",
												children: p.name
											}), inCart && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs font-medium text-blue-600 whitespace-nowrap",
												children: [
													"· ",
													inCart.quantity,
													" in cart"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs text-slate-500 mt-0.5 truncate",
											children: [
												p.company,
												" · ",
												p.category,
												p.barcode ? ` · ${p.barcode}` : ""
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-xs font-mono-num mt-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-500",
												children: "Available: "
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: `font-semibold ${p.currentStock <= 0 ? "text-red-600" : p.currentStock <= p.minStock ? "text-amber-600" : "text-slate-900"}`,
												children: [
													p.currentStock,
													" ",
													p.unit
												]
											})]
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantityStepper, {
										value: qty,
										unit: p.unit,
										min: 0,
										max: remainingAvail,
										disabled: isClosedDay || isZeroOut,
										onChange: (val) => setProductDraftQty(p.id, val)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: isClosedDay || isZeroOut || qty <= 0 || remainingAvail !== void 0 && qty > remainingAvail,
										onClick: () => handleAddToCart(p),
										className: "min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap",
										children: isZeroOut ? "Zero Stock" : "Add"
									})]
								})]
							}, p.id);
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "lg:col-span-5 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 space-y-4 lg:sticky lg:top-20",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between border-b border-slate-100 pb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-semibold text-slate-900 flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									titleLabel,
									" Review Cart (",
									cart.length,
									")"
								] })]
							}), cart.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setCart([]),
								className: "text-xs text-slate-500 hover:text-red-600",
								children: "Clear All"
							})]
						}),
						cart.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-10 text-center text-xs text-slate-500",
							children: [
								"Select products on the left or scan a barcode to add items to this ",
								titleLabel,
								" batch."
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "divide-y divide-slate-100 max-h-80 overflow-y-auto",
							children: cart.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "py-3 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-slate-900 truncate",
											children: item.product.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "text-[11px] text-slate-500",
											children: [
												item.product.company,
												" · Current ",
												item.product.currentStock,
												" ",
												item.product.unit
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleRemoveFromCart(item.product.id),
										className: "p-1 text-slate-400 hover:text-red-600",
										"aria-label": "Remove item",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuantityStepper, {
										value: item.quantity,
										unit: item.product.unit,
										min: 1,
										max: mode === "OUT" ? item.product.currentStock : void 0,
										onChange: (val) => handleUpdateCartQty(item.product.id, val)
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs font-mono-num text-slate-600",
										children: [
											"New:",
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
												className: "text-slate-900",
												children: [
													mode === "IN" ? item.product.currentStock + item.quantity : item.product.currentStock - item.quantity,
													" ",
													item.product.unit
												]
											})
										]
									})]
								})]
							}, item.product.id))
						}),
						cartUnitTotals.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-semibold text-slate-700",
								children: "Batch Totals by Unit"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-mono-num text-slate-900",
								children: cartUnitTotals.map(([u, total]) => `${total} ${u}`).join(" · ")
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-600 mb-1",
								children: "Reference (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: FIELD_LIMITS.REFERENCE_MAX,
								value: reference,
								onChange: (e) => setReference(e.target.value),
								placeholder: "PO / Invoice / Challan #",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-600 mb-1",
								children: "Note (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								maxLength: FIELD_LIMITS.NOTE_MAX,
								value: note,
								onChange: (e) => setNote(e.target.value),
								placeholder: "Supplier or issue note",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
							})] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: submitting || cart.length === 0 || isClosedDay,
							onClick: handleSaveBatch,
							className: "hidden lg:flex w-full min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors",
							children: submitting ? `Saving ${titleLabel}...` : `Save ${titleLabel} (${cart.length} ${cart.length === 1 ? "Product" : "Products"})`
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mobile-sticky-cta lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 py-2.5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: submitting || cart.length === 0 || isClosedDay,
					onClick: handleSaveBatch,
					className: "w-full h-11 rounded-xl bg-blue-600 text-sm font-semibold text-white flex items-center justify-center shadow-sm active:scale-[0.99] disabled:opacity-40 transition-all",
					children: submitting ? `Saving ${titleLabel}...` : `Save ${titleLabel} (${cart.length} ${cart.length === 1 ? "item" : "items"})`
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarcodeScannerModal, {
				isOpen: scannerOpen,
				onClose: () => setScannerOpen(false),
				onDetected: handleBarcodeDetected
			})
		]
	});
};
export { StockMovementPage };
