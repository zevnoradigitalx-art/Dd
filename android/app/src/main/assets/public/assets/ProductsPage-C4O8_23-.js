import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { B as FileSpreadsheet, D as Pen, E as Plus, G as CircleCheck, K as CircleAlert, W as Download, b as Search, i as X, o as Upload, r as require_jsx_runtime, u as Trash2, x as ScanBarcode } from "./react-vendor-CHSd4CYz.js";
import { t as BarcodeScannerModal } from "./BarcodeScannerModal--A3C6zAy.js";
import { C as findDuplicateProduct, O as DEFAULT_UNITS, b as useAuth, k as FIELD_LIMITS, l as useInventory } from "./index-Bn-_e0Q5.js";
import { a as validateImportRow, i as parseProductExcelFile, t as downloadProductImportTemplate } from "./excel-BB8zx-in.js";
// src/pages/ProductsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var ProductsPage = () => {
	const { settings } = useAuth();
	const { products, categories, companies, units, createProduct, updateProduct, deleteProduct, bulkImportProducts, addCustomUnit } = useInventory();
	const [search, setSearch] = (0, import_react.useState)("");
	const [categoryFilter, setCategoryFilter] = (0, import_react.useState)("");
	const [companyFilter, setCompanyFilter] = (0, import_react.useState)("");
	const [scannerMode, setScannerMode] = (0, import_react.useState)(null);
	const [formOpen, setFormOpen] = (0, import_react.useState)(false);
	const [editingProduct, setEditingProduct] = (0, import_react.useState)(null);
	const [barcode, setBarcode] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [company, setCompany] = (0, import_react.useState)("");
	const [unit, setUnit] = (0, import_react.useState)("PCS");
	const [minStock, setMinStock] = (0, import_react.useState)(settings?.defaultMinStock ?? 5);
	const [initialStock, setInitialStock] = (0, import_react.useState)(0);
	const [customUnitInput, setCustomUnitInput] = (0, import_react.useState)("");
	const [showCustomUnitBox, setShowCustomUnitBox] = (0, import_react.useState)(false);
	const [formError, setFormError] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [feedback, setFeedback] = (0, import_react.useState)(null);
	const [importOpen, setImportOpen] = (0, import_react.useState)(false);
	const [importRows, setImportRows] = (0, import_react.useState)([]);
	const [importError, setImportError] = (0, import_react.useState)(null);
	const [importing, setImporting] = (0, import_react.useState)(false);
	const [importSummary, setImportSummary] = (0, import_react.useState)(null);
	const [page, setPage] = (0, import_react.useState)(1);
	const pageSize = 25;
	const availableUnits = (0, import_react.useMemo)(() => {
		const set = new Set(DEFAULT_UNITS);
		units.forEach((u) => set.add(u.name));
		products.forEach((p) => set.add(p.unit));
		return Array.from(set).sort();
	}, [units, products]);
	const categoryOptions = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		categories.forEach((c) => set.add(c.name));
		products.forEach((p) => set.add(p.category));
		return Array.from(set).sort();
	}, [categories, products]);
	const companyOptions = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		companies.forEach((c) => set.add(c.name));
		products.forEach((p) => set.add(p.company));
		return Array.from(set).sort();
	}, [companies, products]);
	const filteredProducts = (0, import_react.useMemo)(() => {
		const q = search.trim().toLowerCase();
		return products.filter((p) => {
			if (categoryFilter && p.category !== categoryFilter) return false;
			if (companyFilter && p.company !== companyFilter) return false;
			if (!q) return true;
			return p.name.toLowerCase().includes(q) || p.barcode && p.barcode.toLowerCase().includes(q) || p.company.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
		});
	}, [
		products,
		search,
		categoryFilter,
		companyFilter
	]);
	const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
	const pagedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);
	const liveDuplicateWarning = (0, import_react.useMemo)(() => {
		if (!formOpen || !name.trim() || !category.trim() || !company.trim() || !unit.trim()) return null;
		return findDuplicateProduct({
			name,
			category,
			company,
			unit,
			barcode,
			excludeId: editingProduct?.id
		}, products);
	}, [
		formOpen,
		name,
		category,
		company,
		unit,
		barcode,
		editingProduct,
		products
	]);
	const openCreateForm = () => {
		setEditingProduct(null);
		setBarcode("");
		setName("");
		setCategory("");
		setCompany("");
		setUnit("PCS");
		setMinStock(settings?.defaultMinStock ?? 5);
		setInitialStock(0);
		setFormError(null);
		setFormOpen(true);
	};
	const openEditForm = (p) => {
		setEditingProduct(p);
		setBarcode(p.barcode || "");
		setName(p.name);
		setCategory(p.category);
		setCompany(p.company);
		setUnit(p.unit);
		setMinStock(p.minStock);
		setInitialStock(p.currentStock);
		setFormError(null);
		setFormOpen(true);
	};
	const handleAddCustomUnit = async () => {
		const clean = customUnitInput.trim().toUpperCase().slice(0, FIELD_LIMITS.UNIT_MAX);
		if (!clean) return;
		await addCustomUnit(clean);
		setUnit(clean);
		setCustomUnitInput("");
		setShowCustomUnitBox(false);
	};
	const handleSaveProduct = async (e) => {
		e.preventDefault();
		setFormError(null);
		if (!name.trim() || !category.trim() || !company.trim() || !unit.trim()) {
			setFormError("Product Name, Category, Company Name, and Unit are required.");
			return;
		}
		if (liveDuplicateWarning) {
			setFormError(`Duplicate prevented: matches "${liveDuplicateWarning.conflictProduct.name}" (${liveDuplicateWarning.conflictProduct.company}).`);
			return;
		}
		setSaving(true);
		try {
			if (editingProduct) {
				await updateProduct(editingProduct.id, {
					name,
					category,
					company,
					unit,
					barcode,
					minStock
				});
				setFeedback(`Updated "${name.trim()}"`);
			} else {
				await createProduct({
					name,
					category,
					company,
					unit,
					barcode,
					minStock,
					initialStock
				});
				setFeedback(`Saved "${name.trim()}"`);
			}
			setFormOpen(false);
		} catch (err) {
			setFormError(err instanceof Error ? err.message : "Failed to save product");
		} finally {
			setSaving(false);
		}
	};
	const handleDelete = async (p) => {
		setFeedback(null);
		try {
			await deleteProduct(p.id);
			setFeedback(`Deleted "${p.name}"`);
		} catch (err) {
			setFeedback(err instanceof Error ? err.message : "Cannot delete product");
		}
	};
	const handleFileUpload = async (e) => {
		const file = e.target.files?.[0];
		if (!file) return;
		setImportError(null);
		setImportSummary(null);
		try {
			const parsed = await parseProductExcelFile(file, products, settings?.defaultMinStock ?? 5);
			setImportRows(parsed);
			setImportOpen(true);
		} catch (err) {
			setImportError(err instanceof Error ? err.message : "Failed to read spreadsheet");
			setImportOpen(true);
		}
		e.target.value = "";
	};
	const updateImportRowField = (rowIndex, field, val) => {
		setImportRows((prev) => {
			const next = prev.map((r) => r.rowIndex === rowIndex ? {
				...r,
				[field]: field === "openingStock" ? Math.max(0, Number(val) || 0) : val
			} : r);
			return next.map((r) => {
				if (r.status === "SKIPPED") return r;
				const v = validateImportRow(r, products, next);
				return {
					...r,
					...v,
					resolution: v.status === "VALID" ? "PENDING" : r.resolution
				};
			});
		});
	};
	const skipImportRow = (rowIndex) => {
		setImportRows((prev) => prev.map((r) => r.rowIndex === rowIndex ? {
			...r,
			status: "SKIPPED",
			resolution: "SKIP"
		} : r));
	};
	const handleCommitImport = async () => {
		setImporting(true);
		setImportError(null);
		try {
			const validRows = importRows.filter((r) => r.status === "VALID");
			const importedCount = await bulkImportProducts(validRows);
			setImportSummary({
				total: importRows.length,
				valid: validRows.length,
				duplicate: importRows.filter((r) => r.status === "DUPLICATE").length,
				invalid: importRows.filter((r) => r.status === "INVALID").length,
				imported: importedCount
			});
			setImportRows([]);
		} catch (err) {
			setImportError(err instanceof Error ? err.message : "Import failed");
		} finally {
			setImporting(false);
		}
	};
	const importStats = (0, import_react.useMemo)(() => {
		return {
			total: importRows.length,
			valid: importRows.filter((r) => r.status === "VALID").length,
			duplicate: importRows.filter((r) => r.status === "DUPLICATE").length,
			invalid: importRows.filter((r) => r.status === "INVALID").length,
			skipped: importRows.filter((r) => r.status === "SKIPPED").length
		};
	}, [importRows]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold text-slate-900",
							children: "Product Catalog"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500",
							children: [products.length, " saved products · Duplicate & barcode protection active"]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => downloadProductImportTemplate(),
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Template"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "w-3.5 h-3.5" }),
										"Import Excel / CSV",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "file",
											accept: ".xlsx,.xls,.csv",
											onChange: handleFileUpload,
											className: "hidden"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: openCreateForm,
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), "Add Product"]
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 md:grid-cols-12 gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "md:col-span-6 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										value: search,
										onChange: (e) => {
											setSearch(e.target.value);
											setPage(1);
										},
										placeholder: "Search by product name, barcode, or company...",
										className: "w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setScannerMode("search"),
									"aria-label": "Scan barcode to search",
									title: "Scan Barcode",
									className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "w-5 h-5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "md:col-span-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: categoryFilter,
									onChange: (e) => {
										setCategoryFilter(e.target.value);
										setPage(1);
									},
									className: "w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Categories"
									}), categoryOptions.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c
									}, c))]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "md:col-span-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									value: companyFilter,
									onChange: (e) => {
										setCompanyFilter(e.target.value);
										setPage(1);
									},
									className: "w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "All Companies"
									}), companyOptions.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c,
										children: c
									}, c))]
								})
							})
						]
					}),
					feedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: feedback }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFeedback(null),
							className: "text-slate-400 hover:text-slate-700",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" })
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-white border border-slate-200 rounded-xl overflow-hidden",
				children: pagedProducts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-10 text-center space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-medium text-slate-700",
							children: "No products match your criteria."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Add a product manually or import an Excel/CSV catalog to get started."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: openCreateForm,
							className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), "Create First Product"]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden md:block overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full text-left border-collapse",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4",
										children: "Barcode"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4",
										children: "Product Name"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4",
										children: "Category"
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
										children: "Current Stock"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Min Stock"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "py-3 px-4 text-right",
										children: "Actions"
									})
								]
							}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
								className: "divide-y divide-slate-100 text-sm",
								children: pagedProducts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-slate-50/70",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 font-mono-num text-xs text-slate-500",
											children: p.barcode || "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 font-medium text-slate-900",
											children: p.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-600",
											children: p.category
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-slate-600",
											children: p.company
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 font-mono-num text-xs font-medium text-slate-700",
											children: p.unit
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num font-semibold text-slate-900",
											children: p.currentStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right font-mono-num text-slate-500",
											children: p.minStock
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2.5 px-4 text-right",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => openEditForm(p),
													className: "p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50",
													title: "Edit Product",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pen, { className: "w-4 h-4" })
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													type: "button",
													onClick: () => handleDelete(p),
													className: "p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50",
													title: "Delete Product",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
												})]
											})
										})
									]
								}, p.id))
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "md:hidden divide-y divide-slate-100",
						children: pagedProducts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 space-y-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm font-semibold text-slate-900 truncate",
										children: p.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500 truncate",
										children: [
											p.company,
											" · ",
											p.category
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num text-sm font-bold text-slate-900 whitespace-nowrap",
									children: [
										p.currentStock,
										" ",
										p.unit
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2 pt-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-mono-num text-xs text-slate-500 truncate",
									children: p.barcode ? `Barcode: ${p.barcode}` : `Min: ${p.minStock} ${p.unit}`
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => openEditForm(p),
										className: "px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700",
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => handleDelete(p),
										className: "px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600",
										children: "Delete"
									})]
								})]
							})]
						}, p.id))
					}),
					totalPages > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"Page ",
							page,
							" of ",
							totalPages,
							" (",
							filteredProducts.length,
							" products)"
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
			formOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-base font-semibold text-slate-900",
							children: editingProduct ? "Edit Product" : "Add New Product"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setFormOpen(false),
							className: "p-1.5 rounded-lg text-slate-400 hover:text-slate-700",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveProduct,
						className: "p-4 sm:p-5 space-y-4",
						children: [
							formError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700",
								children: formError
							}),
							liveDuplicateWarning && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 flex items-start gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: "Potential Duplicate Detected"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									"Matches existing product “",
									liveDuplicateWarning.conflictProduct.name,
									"” (",
									liveDuplicateWarning.conflictProduct.company,
									" ·",
									" ",
									liveDuplicateWarning.conflictProduct.unit,
									")."
								] })] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Barcode Number (Optional)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: FIELD_LIMITS.BARCODE_MAX,
									value: barcode,
									onChange: (e) => setBarcode(e.target.value),
									placeholder: "EAN-13, UPC, or Code 128",
									className: "flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setScannerMode("form"),
									className: "px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50",
									title: "Scan Barcode",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "w-4 h-4" })
								})]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Product Name *"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								maxLength: FIELD_LIMITS.NAME_MAX,
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "e.g. Heavy Duty Bearing 6205",
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-700 mb-1",
										children: "Category *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										list: "product-category-list",
										maxLength: FIELD_LIMITS.CATEGORY_MAX,
										value: category,
										onChange: (e) => setCategory(e.target.value),
										placeholder: "Select or type category",
										className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
										id: "product-category-list",
										children: categoryOptions.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: c }, c))
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-700 mb-1",
										children: "Company Name *"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "text",
										required: true,
										list: "product-company-list",
										maxLength: FIELD_LIMITS.COMPANY_MAX,
										value: company,
										onChange: (e) => setCompany(e.target.value),
										placeholder: "Select or type company",
										className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
										id: "product-company-list",
										children: companyOptions.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: c }, c))
									})
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-1 sm:grid-cols-3 gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-700 mb-1",
										children: "Unit *"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex gap-1.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											value: unit,
											onChange: (e) => setUnit(e.target.value),
											className: "flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white",
											children: availableUnits.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: u,
												children: u
											}, u))
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setShowCustomUnitBox((v) => !v),
											title: "Add Custom Unit",
											className: "px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50",
											children: "+"
										})]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-700 mb-1",
										children: "Minimum Stock"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										step: "any",
										value: minStock,
										onChange: (e) => setMinStock(Math.max(0, Number(e.target.value))),
										className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
									})] }),
									!editingProduct && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-slate-700 mb-1",
										children: "Opening Stock"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "number",
										min: 0,
										step: "any",
										value: initialStock,
										onChange: (e) => setInitialStock(Math.max(0, Number(e.target.value))),
										className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
									})] })
								]
							}),
							showCustomUnitBox && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									maxLength: FIELD_LIMITS.UNIT_MAX,
									value: customUnitInput,
									onChange: (e) => setCustomUnitInput(e.target.value),
									placeholder: "Custom unit (e.g. ROLL, BAG, CARTON)",
									className: "flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs uppercase"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: handleAddCustomUnit,
									className: "px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium",
									children: "Add Unit"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pt-3 border-t border-slate-100 flex items-center justify-end gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setFormOpen(false),
									className: "px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50",
									children: "Cancel"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: saving || !!liveDuplicateWarning,
									className: "px-5 py-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
									children: saving ? "Saving..." : "Save"
								})]
							})
						]
					})]
				})
			}),
			importOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-5xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 py-4 border-b border-slate-200 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "w-5 h-5 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-base font-semibold text-slate-900",
								children: "Excel Product Import & Conflict Resolution"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setImportOpen(false),
							className: "p-1.5 rounded-lg text-slate-400 hover:text-slate-700",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-5 space-y-4",
						children: [
							importError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700",
								children: importError
							}),
							importSummary && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-emerald-800 font-semibold text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-5 h-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Import Complete" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Total Rows: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono-num",
											children: importSummary.total
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Valid Rows: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono-num",
											children: importSummary.valid
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Duplicates: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono-num",
											children: importSummary.duplicate
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Invalid: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono-num",
											children: importSummary.invalid
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: ["Successfully Imported: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "font-mono-num text-emerald-800",
											children: importSummary.imported
										})] })
									]
								})]
							}),
							importRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-lg bg-slate-50 border border-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-500",
												children: "Total Rows"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-bold font-mono-num",
												children: importStats.total
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-lg bg-emerald-50 border border-emerald-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-emerald-700",
												children: "Valid Rows"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-bold font-mono-num text-emerald-800",
												children: importStats.valid
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-lg bg-amber-50 border border-amber-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-amber-700",
												children: "Duplicate Conflicts"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-bold font-mono-num text-amber-800",
												children: importStats.duplicate
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-lg bg-red-50 border border-red-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-red-700",
												children: "Invalid Rows"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-bold font-mono-num text-red-800",
												children: importStats.invalid
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "p-3 rounded-lg bg-slate-50 border border-slate-200",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-slate-500",
												children: "Skipped"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "text-lg font-bold font-mono-num",
												children: importStats.skipped
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "max-h-[50vh] overflow-auto border border-slate-200 rounded-lg",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full text-left border-collapse text-xs",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
											className: "bg-slate-50 border-b border-slate-200 sticky top-0",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Row"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Product Name"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Category"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Company"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Unit"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Opening"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Barcode"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3",
													children: "Validation / Conflict"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "py-2.5 px-3 text-right",
													children: "Action"
												})
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
											className: "divide-y divide-slate-100",
											children: importRows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
												className: r.status === "INVALID" ? "bg-red-50/60" : r.status === "DUPLICATE" ? "bg-amber-50/60" : r.status === "SKIPPED" ? "opacity-50 bg-slate-50" : "",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3 font-mono-num",
														children: r.rowIndex
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: r.name,
															disabled: r.status === "SKIPPED",
															onChange: (e) => updateImportRowField(r.rowIndex, "name", e.target.value),
															className: "w-40 px-2 py-1 rounded border border-slate-300 bg-white"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: r.category,
															disabled: r.status === "SKIPPED",
															onChange: (e) => updateImportRowField(r.rowIndex, "category", e.target.value),
															className: "w-28 px-2 py-1 rounded border border-slate-300 bg-white"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: r.company,
															disabled: r.status === "SKIPPED",
															onChange: (e) => updateImportRowField(r.rowIndex, "company", e.target.value),
															className: "w-32 px-2 py-1 rounded border border-slate-300 bg-white"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: r.unit,
															disabled: r.status === "SKIPPED",
															onChange: (e) => updateImportRowField(r.rowIndex, "unit", e.target.value.toUpperCase()),
															className: "w-16 px-2 py-1 rounded border border-slate-300 bg-white font-mono-num"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "number",
															min: 0,
															step: "any",
															value: r.openingStock,
															disabled: r.status === "SKIPPED",
															onChange: (e) => updateImportRowField(r.rowIndex, "openingStock", e.target.value),
															className: "w-20 px-2 py-1 rounded border border-slate-300 bg-white font-mono-num text-right"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															type: "text",
															value: r.barcode,
															disabled: r.status === "SKIPPED",
															onChange: (e) => updateImportRowField(r.rowIndex, "barcode", e.target.value),
															className: "w-28 px-2 py-1 rounded border border-slate-300 bg-white font-mono-num"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
														className: "py-2 px-3 max-w-xs",
														children: [
															r.status === "VALID" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "font-medium text-emerald-700",
																children: "Valid"
															}),
															r.status === "SKIPPED" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-slate-500",
																children: "Skipped"
															}),
															r.status === "INVALID" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: "text-red-700",
																children: r.errors.join("; ")
															}),
															r.status === "DUPLICATE" && r.duplicateMatch && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "text-amber-800",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																		className: "font-semibold",
																		children: "Conflict:"
																	}),
																	" Existing “",
																	r.duplicateMatch.conflictProduct.name,
																	"” (",
																	r.duplicateMatch.conflictProduct.company,
																	" ·",
																	" ",
																	r.duplicateMatch.conflictProduct.unit,
																	")",
																	r.duplicateMatch.conflictProduct.barcode ? ` [${r.duplicateMatch.conflictProduct.barcode}]` : "",
																	". Edit row fields to differentiate or skip."
																]
															})
														]
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
														className: "py-2 px-3 text-right",
														children: r.status !== "SKIPPED" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
															type: "button",
															onClick: () => skipImportRow(r.rowIndex),
															className: "px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100",
															children: "Skip"
														})
													})
												]
											}, r.rowIndex))
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center justify-between gap-3 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-slate-500",
										children: [
											"Valid rows (",
											importStats.valid,
											") will be imported. Duplicate or invalid rows are never silently overwritten."
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => setImportOpen(false),
											className: "px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700",
											children: "Close"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: importing || importStats.valid === 0,
											onClick: handleCommitImport,
											className: "px-5 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
											children: importing ? "Importing..." : `Import ${importStats.valid} Valid Products`
										})]
									})]
								})
							] })
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarcodeScannerModal, {
				isOpen: scannerMode !== null,
				onClose: () => setScannerMode(null),
				onDetected: (code) => {
					if (scannerMode === "form") setBarcode(code);
					else {
						setSearch(code);
						setPage(1);
					}
				}
			})
		]
	});
};
export { ProductsPage };
