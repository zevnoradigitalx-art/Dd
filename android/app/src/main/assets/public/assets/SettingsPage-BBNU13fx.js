import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { E as Plus, G as CircleCheck, I as Laptop, W as Download, h as Smartphone, j as LogOut, m as Sparkles, r as require_jsx_runtime, u as Trash2, w as RefreshCw, z as HardDrive } from "./react-vendor-CHSd4CYz.js";
import { S as computeProductSnapshotForDate, a as usePWAInstall, b as useAuth, g as getTodayDateStr, i as useOnlineStatus, l as useInventory, n as PWAInstallButton, r as AndroidAPKDownloadButton, t as prefetchAllAppModules, y as useDevicePreferences } from "./index-Bn-_e0Q5.js";
import { n as exportStockReportExcel } from "./excel-BB8zx-in.js";
// src/pages/SettingsPage.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var SettingsPage = () => {
	const { user, profile, settings, logout } = useAuth();
	const { products, categories, companies, units, dailyIndex, transactions, physicalCounts, hasPendingSync, addCategory, deleteCategory, addCompany, deleteCompany, addCustomUnit, deleteCustomUnit, updateSettings } = useInventory();
	const isOnline = useOnlineStatus();
	const { isInstalled, isNativeApp, platform } = usePWAInstall();
	const { layoutMode, setLayoutMode, smoothAnimations, setSmoothAnimations, offlineCacheMb, detectedDevice } = useDevicePreferences();
	const [businessName, setBusinessName] = (0, import_react.useState)(settings?.businessName || profile?.businessName || "My Inventory Warehouse");
	const [dateFormat, setDateFormat] = (0, import_react.useState)(settings?.dateFormat || "DD MMM YYYY");
	const [defaultMinStock, setDefaultMinStock] = (0, import_react.useState)(settings?.defaultMinStock ?? 5);
	const [savingSettings, setSavingSettings] = (0, import_react.useState)(false);
	const [savedNotice, setSavedNotice] = (0, import_react.useState)(null);
	const [storageInfo, setStorageInfo] = (0, import_react.useState)(null);
	const [preCaching, setPreCaching] = (0, import_react.useState)(false);
	const [preCacheDone, setPreCacheDone] = (0, import_react.useState)(false);
	const [newCategory, setNewCategory] = (0, import_react.useState)("");
	const [newCompany, setNewCompany] = (0, import_react.useState)("");
	const [newUnit, setNewUnit] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (typeof navigator !== "undefined" && navigator.storage?.estimate) navigator.storage.estimate().then((est) => {
			const usedMb = ((est.usage || 0) / 1048576).toFixed(2);
			const quotaMb = est.quota ? Math.round(est.quota / 1048576).toLocaleString() : "—";
			setStorageInfo({
				usedMb,
				quotaMb
			});
		}).catch(() => {});
	}, [preCacheDone]);
	const handlePreCacheOffline = async () => {
		setPreCaching(true);
		setPreCacheDone(false);
		try {
			await prefetchAllAppModules();
			setPreCacheDone(true);
		} finally {
			setPreCaching(false);
		}
	};
	const handleSaveSettings = async (e) => {
		e.preventDefault();
		setSavingSettings(true);
		setSavedNotice(null);
		try {
			await updateSettings({
				businessName: businessName.trim() || "My Inventory Warehouse",
				dateFormat,
				defaultMinStock
			});
			setSavedNotice("Workspace settings saved and synced.");
		} finally {
			setSavingSettings(false);
		}
	};
	const handleFullBackupExport = async () => {
		const today = getTodayDateStr();
		const productsMap = new Map(products.map((p) => [p.id, p]));
		await exportStockReportExcel({
			businessName,
			reportTitle: "Complete Inventory Backup",
			dateLabel: `As of ${today}`,
			filename: `StockMasterPro_Full_Backup_${today}.xlsx`,
			rows: products.map((p) => computeProductSnapshotForDate(p, today, dailyIndex)),
			transactions,
			physicalCounts,
			productsMap
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 max-w-4xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-4",
						children: [user?.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: user.photoURL,
							alt: user.displayName || "Profile",
							referrerPolicy: "no-referrer",
							className: "w-12 h-12 rounded-full object-cover border border-slate-200"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center",
							children: (user?.displayName || "U").slice(0, 1).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold text-slate-900",
							children: profile?.displayName || user?.displayName
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500",
							children: [
								user?.email,
								" · Account UID: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono-num",
									children: [user?.uid.slice(0, 10), "..."]
								})
							]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "header" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: logout,
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), "Sign Out"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						"Cloud Sync:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: isOnline ? "text-emerald-700" : "text-amber-700",
							children: !isOnline ? "Offline (Local persistence active)" : hasPendingSync ? "Synchronizing pending writes..." : "Synchronized with Cloud Firestore"
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: handleFullBackupExport,
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), "Download Full Excel Backup"]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold text-slate-900",
								children: "Mobile & Desktop Support · Smoothness & Offline Cache"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-slate-600",
								children: [
									"Detected device: ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-slate-900 capitalize",
										children: detectedDevice
									}),
									" (",
									platform === "ios" ? "iPhone / iPad" : platform === "android" ? "Android" : "Computer",
									") · Allocated Offline Cache:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "font-mono-num text-slate-900",
										children: [offlineCacheMb, " MB"]
									})
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2.5",
							children: [isInstalled ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), isNativeApp ? "Android Native App" : "Installed Standalone App"]
								}), !isNativeApp && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: typeof window !== "undefined" ? window.location.origin : "/",
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-xs font-medium text-blue-600 hover:text-blue-700 underline",
									children: "Visit Website"
								})]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "card" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AndroidAPKDownloadButton, { variant: "card" })]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							className: "block text-xs font-medium text-slate-700",
							children: "Interface Layout Mode (Mobile / Desktop)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
							children: [
								{
									id: "auto",
									label: "Auto Detect",
									desc: "Adapts automatically to screen size"
								},
								{
									id: "mobile",
									label: "Mobile Touch",
									desc: "Touch drawer & mobile-friendly layout"
								},
								{
									id: "desktop",
									label: "Desktop Wide",
									desc: "Persistent sidebar & wide tables"
								}
							].map((opt) => {
								const active = layoutMode === opt.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setLayoutMode(opt.id),
									className: `p-3 rounded-xl border text-left transition-all ${active ? "border-blue-600 bg-blue-50/70 ring-1 ring-blue-600" : "border-slate-200 bg-white hover:bg-slate-50"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2 text-xs font-semibold text-slate-900",
										children: [opt.id === "mobile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5 text-blue-600" }) : opt.id === "desktop" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Laptop, { className: "w-3.5 h-3.5 text-blue-600" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "w-3.5 h-3.5 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: opt.label })]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-500 mt-1",
										children: opt.desc
									})]
								}, opt.id);
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-xs font-semibold text-slate-900",
								children: "Smooth Page Transitions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[11px] text-slate-500 mt-0.5",
								children: "Silky fade & slide animations on clicks"
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setSmoothAnimations(!smoothAnimations),
								className: `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${smoothAnimations ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700"}`,
								children: smoothAnimations ? "Smooth On" : "Instant"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-1.5 text-xs font-semibold text-slate-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HardDrive, { className: "w-3.5 h-3.5 text-blue-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "50 MB Offline Storage" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-slate-500 mt-0.5 truncate font-mono-num",
									children: storageInfo ? `Used ${storageInfo.usedMb} MB · Ready` : "50 MB IndexedDB Cache Active"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								disabled: preCaching,
								onClick: handlePreCacheOffline,
								className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `w-3.5 h-3.5 ${preCaching ? "animate-spin" : ""}` }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: preCaching ? "Caching..." : preCacheDone ? "Cached" : "Pre-Cache App" })]
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "bg-white border border-slate-200 rounded-xl p-4 sm:p-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold text-slate-900",
						children: "Workspace Preferences"
					}),
					savedNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-4 h-4" }), savedNotice]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: handleSaveSettings,
						className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Business / Warehouse Name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								required: true,
								value: businessName,
								onChange: (e) => setBusinessName(e.target.value),
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Default Date Format"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: dateFormat,
								onChange: (e) => setDateFormat(e.target.value),
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "DD MMM YYYY",
										children: "05 Dec 2026"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "YYYY-MM-DD",
										children: "2026-12-05"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "DD/MM/YYYY",
										children: "05/12/2026"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "MM/DD/YYYY",
										children: "12/05/2026"
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "block text-xs font-medium text-slate-700 mb-1",
								children: "Default Minimum Stock Level"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								value: defaultMinStock,
								onChange: (e) => setDefaultMinStock(Math.max(0, Number(e.target.value))),
								className: "w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-3 flex justify-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									disabled: savingSettings,
									className: "px-5 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40",
									children: savingSettings ? "Saving..." : "Save Preferences"
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-semibold text-slate-900",
								children: [
									"Categories (",
									categories.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newCategory,
									onChange: (e) => setNewCategory(e.target.value),
									placeholder: "Add category",
									className: "flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										if (!newCategory.trim()) return;
										await addCategory(newCategory);
										setNewCategory("");
									},
									className: "px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs",
								children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => deleteCategory(c.id),
										className: "text-slate-400 hover:text-red-600",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								}, c.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-semibold text-slate-900",
								children: [
									"Companies (",
									companies.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newCompany,
									onChange: (e) => setNewCompany(e.target.value),
									placeholder: "Add company",
									className: "flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										if (!newCompany.trim()) return;
										await addCompany(newCompany);
										setNewCompany("");
									},
									className: "px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs",
								children: companies.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "truncate",
										children: c.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => deleteCompany(c.id),
										className: "text-slate-400 hover:text-red-600",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								}, c.id))
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-white border border-slate-200 rounded-xl p-5 space-y-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "text-sm font-semibold text-slate-900",
								children: [
									"Units (",
									units.length,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "text",
									value: newUnit,
									onChange: (e) => setNewUnit(e.target.value),
									placeholder: "Custom unit",
									className: "flex-1 min-w-0 px-3 py-1.5 rounded-lg border border-slate-300 text-xs uppercase"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: async () => {
										if (!newUnit.trim()) return;
										await addCustomUnit(newUnit);
										setNewUnit("");
									},
									className: "px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-3.5 h-3.5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs",
								children: units.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "py-2 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "font-mono-num font-medium",
										children: [
											u.name,
											" ",
											u.isDefault ? "· Default" : ""
										]
									}), !u.isDefault && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => deleteCustomUnit(u.id),
										className: "text-slate-400 hover:text-red-600",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-3.5 h-3.5" })
									})]
								}, u.id))
							})
						]
					})
				]
			})
		]
	});
};
export { SettingsPage };
