const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/DashboardPage--ZEdW0VS.js","assets/rolldown-runtime-BOZwL7Z0.js","assets/charts-BHdKCnWS.js","assets/react-vendor-CHSd4CYz.js","assets/PrintHeader-CKU20rfX.js","assets/excel-BB8zx-in.js","assets/excel-VbVfrnd-.js","assets/ProductsPage-C4O8_23-.js","assets/BarcodeScannerModal--A3C6zAy.js","assets/scanner-cT2CPmIa.js","assets/OpeningStockPage-D3m4B3h6.js","assets/StockOverviewPage-BfeqEHwV.js","assets/StockMovementPage-BfBLujLD.js","assets/DailyClosingPage-2gn9A7mR.js","assets/StockHistoryPage-vq6r7W2d.js","assets/ReportsPage-6zfBk70y.js","assets/SettingsPage-BBNU13fx.js"])))=>i.map(i=>d[i]);
import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { $ as ArrowRight, A as Menu, B as FileSpreadsheet, F as Layers, G as CircleCheck, H as ExternalLink, K as CircleAlert, M as Lock, N as LoaderCircle, O as Package, P as LayoutDashboard, Q as ArrowUpFromLine, R as History, V as FileChartColumn, W as Download, X as CalendarCheck2, Z as Bell, a as WifiOff, d as Terminal, et as ArrowDownToLine, f as TableProperties, h as Smartphone, i as X, j as LogOut, n as AnimatePresence, p as SquarePlus, q as ChartColumn, r as require_jsx_runtime, s as TriangleAlert, t as motion, tt as require_client, v as Share, w as RefreshCw, x as ScanBarcode, y as Settings } from "./react-vendor-CHSd4CYz.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { C as signInWithPopup, E as initializeApp, S as onAuthStateChanged, T as signOut, _ as initializeFirestore, a as onSnapshot, b as getAuth, c as query, d as updateDoc, f as where, g as getFirestore, h as doc, i as limit, l as runTransaction, m as collection, n as getDoc, o as persistentLocalCache, p as writeBatch, r as getDocFromServer, s as persistentMultipleTabManager, t as deleteDoc, u as setDoc, v as serverTimestamp, w as signInWithRedirect, x as getRedirectResult, y as GoogleAuthProvider } from "./firebase-DMHGLai4.js";
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// firebase-applet-config.json
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_client = require_client();
var firebase_applet_config_default = {
	projectId: "semiotic-welder-04cnq",
	appId: "1:852243903457:web:e5f0a3f4c6122bc3dbd8a0",
	apiKey: "AIzaSyBRhhIUe_2zd_hgI4-WJXfI39hPQa_CPNE",
	authDomain: "semiotic-welder-04cnq.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-7d57258f-3a86-4739-afce-aeb43938eb01",
	storageBucket: "semiotic-welder-04cnq.firebasestorage.app",
	messagingSenderId: "852243903457",
	measurementId: "",
	oAuthClientId: "852243903457-12u5h59kvlinmm6v6e5iqcrk2hmgb40a.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
// src/firebase.ts
var app = initializeApp(firebase_applet_config_default);
var dbInstance;
try {
	dbInstance = initializeFirestore(app, { localCache: persistentLocalCache({
		cacheSizeBytes: 52428800,
		tabManager: persistentMultipleTabManager()
	}) }, firebase_applet_config_default.firestoreDatabaseId);
} catch {
	dbInstance = getFirestore(app, firebase_applet_config_default.firestoreDatabaseId);
}
var db = dbInstance;
var auth = getAuth(app);
var googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error: ", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
async function testConnection() {
	try {
		await getDocFromServer(doc(db, "test", "connection"));
		return { online: true };
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) {
			console.error("Please check your Firebase configuration.");
			return {
				online: false,
				message: "The client is offline. Changes will sync when reconnected."
			};
		}
		return { online: true };
	}
}
// src/types/inventory.ts
var DEFAULT_UNITS = [
	"PCS",
	"BOX",
	"PACK",
	"KG",
	"GRAM",
	"LTR",
	"DOZEN",
	"SET"
];
var FIELD_LIMITS = {
	ID_MAX: 128,
	ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
	BARCODE_MAX: 64,
	NAME_MAX: 160,
	CATEGORY_MAX: 80,
	COMPANY_MAX: 100,
	UNIT_MAX: 32,
	NOTE_MAX: 300,
	REFERENCE_MAX: 120,
	BUSINESS_NAME_MAX: 140,
	SUMMARY_MAX: 400,
	DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/
};
// src/utils/ledger.ts
function normalizeText(value) {
	return value.trim().replace(/\s+/g, " ").toLowerCase();
}
function sanitizeString(value, maxLength) {
	return value.trim().replace(/\s+/g, " ").slice(0, maxLength);
}
function makeSafeId(prefix, ...parts) {
	const joined = [prefix, ...parts].map((p) => p.replace(/[^a-zA-Z0-9_-]/g, "_")).join("_");
	if (joined.length <= 128) return joined;
	return joined.slice(0, 128);
}
function makeDailyStockDocId(userId, date, productId) {
	return `${userId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 28)}_${date.replace(/[^0-9-]/g, "")}_${productId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80)}`.slice(0, 128);
}
function makeClosingReportDocId(userId, date) {
	return `${userId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 40)}_${date}`.slice(0, 128);
}
function generateRandomId(prefix = "id") {
	return `${prefix}_${typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID().replace(/-/g, "") : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`}`.slice(0, 64);
}
function getStockStatus(quantity, minStock) {
	if (quantity <= 0) return "Out of Stock";
	if (quantity <= minStock) return "Low Stock";
	return "Available";
}
function buildDailyStockIndex(dailyStocks) {
	const map = /* @__PURE__ */ new Map();
	for (const row of dailyStocks) {
		const list = map.get(row.productId) || [];
		list.push(row);
		map.set(row.productId, list);
	}
	for (const [key, list] of map.entries()) {
		list.sort((a, b) => a.date.localeCompare(b.date));
		map.set(key, list);
	}
	return map;
}
function computeProductSnapshotForDate(product, targetDate, dailyIndex) {
	const records = dailyIndex.get(product.id) || [];
	const exact = records.find((r) => r.date === targetDate);
	if (exact) return {
		product,
		date: targetDate,
		openingStock: exact.openingStock,
		stockIn: exact.stockIn,
		stockOut: exact.stockOut,
		adjustmentNet: exact.adjustmentNet,
		closingStock: exact.closingStock,
		isClosed: exact.isClosed,
		status: getStockStatus(exact.closingStock, product.minStock)
	};
	let priorRecord;
	for (let i = records.length - 1; i >= 0; i--) if (records[i].date < targetDate) {
		priorRecord = records[i];
		break;
	}
	const carriedBalance = priorRecord ? priorRecord.closingStock : records.length === 0 && targetDate >= product.createdDate ? product.currentStock : 0;
	return {
		product,
		date: targetDate,
		openingStock: carriedBalance,
		stockIn: 0,
		stockOut: 0,
		adjustmentNet: 0,
		closingStock: carriedBalance,
		isClosed: false,
		status: getStockStatus(carriedBalance, product.minStock)
	};
}
function computePeriodProductSummaries(products, dailyIndex, startDate, endDate) {
	return products.map((product) => {
		const startSnap = computeProductSnapshotForDate(product, startDate, dailyIndex);
		const endSnap = computeProductSnapshotForDate(product, endDate, dailyIndex);
		const records = (dailyIndex.get(product.id) || []).filter((r) => r.date >= startDate && r.date <= endDate);
		let stockIn = 0;
		let stockOut = 0;
		let adjustmentNet = 0;
		for (const r of records) {
			stockIn += r.stockIn;
			stockOut += r.stockOut;
			adjustmentNet += r.adjustmentNet;
		}
		return {
			product,
			openingStock: startSnap.openingStock,
			stockIn,
			stockOut,
			adjustmentNet,
			closingStock: endSnap.closingStock,
			status: getStockStatus(endSnap.closingStock, product.minStock)
		};
	});
}
function groupTotalsByUnit(summaries) {
	const map = /* @__PURE__ */ new Map();
	for (const item of summaries) {
		const unit = item.product.unit;
		const existing = map.get(unit) || {
			unit,
			openingStock: 0,
			stockIn: 0,
			stockOut: 0,
			closingStock: 0,
			productCount: 0
		};
		existing.openingStock += item.openingStock;
		existing.stockIn += item.stockIn;
		existing.stockOut += item.stockOut;
		existing.closingStock += item.closingStock;
		existing.productCount += 1;
		map.set(unit, existing);
	}
	return Array.from(map.values()).sort((a, b) => a.unit.localeCompare(b.unit));
}
function findDuplicateProduct(candidate, existingProducts) {
	const normName = normalizeText(candidate.name);
	const normCategory = normalizeText(candidate.category);
	const normCompany = normalizeText(candidate.company);
	const normUnit = normalizeText(candidate.unit);
	const cleanBarcode = candidate.barcode ? candidate.barcode.trim() : "";
	for (const p of existingProducts) {
		if (candidate.excludeId && p.id === candidate.excludeId) continue;
		if (cleanBarcode && p.barcode && p.barcode.trim() === cleanBarcode) return {
			conflictProduct: p,
			reason: "BARCODE_EXACT"
		};
		const pName = normalizeText(p.name);
		const pCat = normalizeText(p.category);
		const pComp = normalizeText(p.company);
		const pUnit = normalizeText(p.unit);
		if (pName === normName && pComp === normCompany && pCat === normCategory && pUnit === normUnit) return {
			conflictProduct: p,
			reason: "PRODUCT_SIGNATURE_EXACT"
		};
		if (pName === normName && pComp === normCompany && pUnit === normUnit) return {
			conflictProduct: p,
			reason: "NAME_AND_COMPANY_MATCH"
		};
	}
	return null;
}
function getActiveTransactions(transactions) {
	return transactions.filter((t) => !t.isReversed);
}
// src/contexts/AuthContext.tsx
var import_jsx_runtime = require_jsx_runtime();
var AuthContext = (0, import_react.createContext)(null);
var AuthProvider = ({ children }) => {
	const [user, setUser] = (0, import_react.useState)(null);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [authReady, setAuthReady] = (0, import_react.useState)(false);
	const [signingIn, setSigningIn] = (0, import_react.useState)(false);
	const [authError, setAuthError] = (0, import_react.useState)(null);
	const ensureUserProvisioned = async (firebaseUser) => {
		const uid = firebaseUser.uid;
		const userRef = doc(db, "users", uid);
		const settingsRef = doc(db, "settings", uid);
		try {
			if (!(await getDoc(userRef)).exists()) {
				const displayName = sanitizeString(firebaseUser.displayName || "Inventory Manager", 120);
				const payload = {
					uid,
					email: sanitizeString(firebaseUser.email || "user@example.com", 200),
					displayName,
					...firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL.slice(0, 500) } : {},
					businessName: "My Inventory Warehouse",
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				};
				await setDoc(userRef, payload);
			}
			if (!(await getDoc(settingsRef)).exists()) {
				await setDoc(settingsRef, {
					userId: uid,
					businessName: "My Inventory Warehouse",
					dateFormat: "DD MMM YYYY",
					defaultMinStock: 5,
					updatedAt: serverTimestamp()
				});
				const batch = writeBatch(db);
				for (const unitName of DEFAULT_UNITS) {
					const unitId = makeSafeId("unit", uid.slice(0, 16), unitName);
					batch.set(doc(db, "units", unitId), {
						id: unitId,
						userId: uid,
						name: unitName,
						isDefault: true,
						createdAt: serverTimestamp(),
						updatedAt: serverTimestamp()
					});
				}
				await batch.commit();
			}
			const [freshUser, freshSettings] = await Promise.all([getDoc(userRef), getDoc(settingsRef)]);
			if (freshUser.exists()) setProfile(freshUser.data());
			if (freshSettings.exists()) setSettings(freshSettings.data());
		} catch (error) {
			handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
		}
	};
	(0, import_react.useEffect)(() => {
		testConnection();
		getRedirectResult(auth).catch((error) => {
			const msg = error instanceof Error ? error.message : "Google Sign-In redirect failed";
			setAuthError(msg);
		});
		const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
			setUser(firebaseUser);
			if (firebaseUser) try {
				await ensureUserProvisioned(firebaseUser);
			} catch (err) {
				setAuthError(err instanceof Error ? err.message : "Failed to initialize account");
			}
			else {
				setProfile(null);
				setSettings(null);
			}
			setAuthReady(true);
		});
		return () => unsub();
	}, []);
	const signInWithGoogle = async () => {
		setAuthError(null);
		setSigningIn(true);
		try {
			await signInWithPopup(auth, googleProvider);
		} catch (error) {
			const code = error?.code || "";
			if (code === "auth/operation-not-supported-in-this-environment" || code === "auth/popup-blocked") {
				await signInWithRedirect(auth, googleProvider);
				return;
			}
			const msg = error instanceof Error ? error.message : "Google Sign-In failed";
			if (!msg.includes("popup-closed-by-user")) setAuthError(msg);
		} finally {
			setSigningIn(false);
		}
	};
	const logout = async () => {
		await signOut(auth);
	};
	const refreshProfile = async () => {
		if (!user) return;
		try {
			const [uSnap, sSnap] = await Promise.all([getDoc(doc(db, "users", user.uid)), getDoc(doc(db, "settings", user.uid))]);
			if (uSnap.exists()) setProfile(uSnap.data());
			if (sSnap.exists()) setSettings(sSnap.data());
		} catch (err) {
			handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthContext.Provider, {
		value: {
			user,
			profile,
			settings,
			authReady,
			signingIn,
			authError,
			signInWithGoogle,
			logout,
			refreshProfile
		},
		children
	});
};
function useAuth() {
	const ctx = (0, import_react.useContext)(AuthContext);
	if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
	return ctx;
}
// src/contexts/DevicePreferencesContext.tsx
var STORAGE_KEY = "smp_device_preferences_v1";
var DEFAULT_PREFS = {
	layoutMode: "auto",
	smoothAnimations: true,
	offlineCacheMb: 50
};
function readStoredPrefs() {
	if (typeof window === "undefined") return DEFAULT_PREFS;
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_PREFS;
		const parsed = JSON.parse(raw);
		return {
			layoutMode: parsed.layoutMode === "mobile" || parsed.layoutMode === "desktop" || parsed.layoutMode === "auto" ? parsed.layoutMode : "auto",
			smoothAnimations: typeof parsed.smoothAnimations === "boolean" ? parsed.smoothAnimations : true,
			offlineCacheMb: 50
		};
	} catch {
		return DEFAULT_PREFS;
	}
}
function detectViewportDevice() {
	if (typeof window === "undefined") return "desktop";
	const w = window.innerWidth;
	if (w < 768) return "mobile";
	if (w < 1024) return "tablet";
	return "desktop";
}
var DevicePreferencesContext = (0, import_react.createContext)(null);
var DevicePreferencesProvider = ({ children }) => {
	const [prefs, setPrefs] = (0, import_react.useState)(() => readStoredPrefs());
	const [detectedDevice, setDetectedDevice] = (0, import_react.useState)(() => detectViewportDevice());
	(0, import_react.useEffect)(() => {
		const onResize = () => setDetectedDevice(detectViewportDevice());
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
	}, []);
	(0, import_react.useEffect)(() => {
		try {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
		} catch {}
		if (typeof document !== "undefined") {
			document.documentElement.dataset.smooth = prefs.smoothAnimations ? "true" : "false";
			document.documentElement.dataset.layout = prefs.layoutMode;
		}
	}, [prefs]);
	const setLayoutMode = (layoutMode) => setPrefs((prev) => ({
		...prev,
		layoutMode
	}));
	const setSmoothAnimations = (smoothAnimations) => setPrefs((prev) => ({
		...prev,
		smoothAnimations
	}));
	const effectiveLayout = prefs.layoutMode === "mobile" ? "mobile" : prefs.layoutMode === "desktop" ? "desktop" : detectedDevice === "desktop" ? "desktop" : "mobile";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DevicePreferencesContext.Provider, {
		value: {
			...prefs,
			setLayoutMode,
			setSmoothAnimations,
			detectedDevice,
			effectiveLayout
		},
		children
	});
};
function useDevicePreferences() {
	const ctx = (0, import_react.useContext)(DevicePreferencesContext);
	if (!ctx) throw new Error("useDevicePreferences must be used inside DevicePreferencesProvider");
	return ctx;
}
// src/utils/dates.ts
function getTodayDateStr() {
	const now = /* @__PURE__ */ new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
function getCurrentTimeStr() {
	const now = /* @__PURE__ */ new Date();
	return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
}
function addDays(dateStr, deltaDays) {
	const [y, m, d] = dateStr.split("-").map(Number);
	const dt = new Date(y, m - 1, d);
	dt.setDate(dt.getDate() + deltaDays);
	return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function getYesterdayDateStr(baseDateStr = getTodayDateStr()) {
	return addDays(baseDateStr, -1);
}
function getStartOfWeekStr(baseDateStr = getTodayDateStr()) {
	const [y, m, d] = baseDateStr.split("-").map(Number);
	const dt = new Date(y, m - 1, d);
	const day = dt.getDay();
	const diff = day === 0 ? -6 : 1 - day;
	dt.setDate(dt.getDate() + diff);
	return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}
function getMonthRange(year, monthIndex0) {
	const start = `${year}-${String(monthIndex0 + 1).padStart(2, "0")}-01`;
	const lastDay = new Date(year, monthIndex0 + 1, 0).getDate();
	return {
		start,
		end: `${year}-${String(monthIndex0 + 1).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`
	};
}
function getYearRange(year) {
	return {
		start: `${year}-01-01`,
		end: `${year}-12-31`
	};
}
function formatDisplayDate(dateStr, format = "DD MMM YYYY") {
	if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;
	const [y, m, d] = dateStr.split("-");
	if (format === "YYYY-MM-DD") return dateStr;
	if (format === "DD/MM/YYYY") return `${d}/${m}/${y}`;
	if (format === "MM/DD/YYYY") return `${m}/${d}/${y}`;
	return `${d} ${[
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	][Number(m) - 1] || m} ${y}`;
}
function enumerateDates(startDate, endDate, maxDays = 400) {
	const dates = [];
	let cursor = startDate;
	let guard = 0;
	while (cursor <= endDate && guard < maxDays) {
		dates.push(cursor);
		cursor = addDays(cursor, 1);
		guard++;
	}
	return dates;
}
var MONTH_NAMES = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
// src/contexts/InventoryContext.tsx
var InventoryContext = (0, import_react.createContext)(null);
var InventoryProvider = ({ children }) => {
	const { user, authReady, refreshProfile } = useAuth();
	const uid = user?.uid || null;
	const [products, setProducts] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [companies, setCompanies] = (0, import_react.useState)([]);
	const [units, setUnits] = (0, import_react.useState)([]);
	const [dailyStocks, setDailyStocks] = (0, import_react.useState)([]);
	const [transactions, setTransactions] = (0, import_react.useState)([]);
	const [physicalCounts, setPhysicalCounts] = (0, import_react.useState)([]);
	const [adjustments, setAdjustments] = (0, import_react.useState)([]);
	const [closingReports, setClosingReports] = (0, import_react.useState)([]);
	const [auditLogs, setAuditLogs] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(true);
	const [pendingFlags, setPendingFlags] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (!authReady) return;
		if (!uid) {
			setProducts([]);
			setCategories([]);
			setCompanies([]);
			setUnits([]);
			setDailyStocks([]);
			setTransactions([]);
			setPhysicalCounts([]);
			setAdjustments([]);
			setClosingReports([]);
			setAuditLogs([]);
			setLoading(false);
			return;
		}
		setLoading(true);
		let readyCount = 0;
		const totalSubs = 10;
		const markReady = () => {
			readyCount += 1;
			if (readyCount >= totalSubs) setLoading(false);
		};
		const setPending = (key, val) => {
			setPendingFlags((prev) => prev[key] === val ? prev : {
				...prev,
				[key]: val
			});
		};
		const subs = [
			onSnapshot(query(collection(db, "products"), where("userId", "==", uid), limit(500)), { includeMetadataChanges: true }, (snap) => {
				setPending("products", snap.metadata.hasPendingWrites);
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => a.name.localeCompare(b.name));
				setProducts(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "products")),
			onSnapshot(query(collection(db, "categories"), where("userId", "==", uid), limit(200)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => a.name.localeCompare(b.name));
				setCategories(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "categories")),
			onSnapshot(query(collection(db, "companies"), where("userId", "==", uid), limit(200)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => a.name.localeCompare(b.name));
				setCompanies(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "companies")),
			onSnapshot(query(collection(db, "units"), where("userId", "==", uid), limit(100)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => a.name.localeCompare(b.name));
				setUnits(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "units")),
			onSnapshot(query(collection(db, "dailyStock"), where("userId", "==", uid), limit(2500)), { includeMetadataChanges: true }, (snap) => {
				setPending("dailyStock", snap.metadata.hasPendingWrites);
				setDailyStocks(snap.docs.map((d) => d.data()));
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "dailyStock")),
			onSnapshot(query(collection(db, "stockTransactions"), where("userId", "==", uid), limit(1500)), { includeMetadataChanges: true }, (snap) => {
				setPending("stockTransactions", snap.metadata.hasPendingWrites);
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => {
					const cmp = b.date.localeCompare(a.date);
					if (cmp !== 0) return cmp;
					return b.time.localeCompare(a.time);
				});
				setTransactions(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "stockTransactions")),
			onSnapshot(query(collection(db, "physicalCounts"), where("userId", "==", uid), limit(500)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => b.date.localeCompare(a.date));
				setPhysicalCounts(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "physicalCounts")),
			onSnapshot(query(collection(db, "stockAdjustments"), where("userId", "==", uid), limit(500)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => b.date.localeCompare(a.date));
				setAdjustments(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "stockAdjustments")),
			onSnapshot(query(collection(db, "closingReports"), where("userId", "==", uid), limit(365)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => b.date.localeCompare(a.date));
				setClosingReports(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "closingReports")),
			onSnapshot(query(collection(db, "auditLogs"), where("userId", "==", uid), limit(500)), (snap) => {
				const list = snap.docs.map((d) => d.data());
				list.sort((a, b) => {
					const cmp = b.date.localeCompare(a.date);
					if (cmp !== 0) return cmp;
					return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
				});
				setAuditLogs(list);
				markReady();
			}, (err) => handleFirestoreError(err, OperationType.LIST, "auditLogs"))
		];
		return () => subs.forEach((unsub) => unsub());
	}, [authReady, uid]);
	const dailyIndex = (0, import_react.useMemo)(() => buildDailyStockIndex(dailyStocks), [dailyStocks]);
	const hasPendingSync = (0, import_react.useMemo)(() => Object.values(pendingFlags).some(Boolean), [pendingFlags]);
	const ensureDimensionRecordsInBatch = (batch, currentUid, categoryName, companyName, unitName, seenCats, seenComps, seenUnits) => {
		const normCat = normalizeText(categoryName);
		if (normCat && !seenCats.has(normCat)) {
			seenCats.add(normCat);
			const catId = makeSafeId("cat", currentUid.slice(0, 12), normCat.slice(0, 40));
			batch.set(doc(db, "categories", catId), {
				id: catId,
				userId: currentUid,
				name: sanitizeString(categoryName, FIELD_LIMITS.CATEGORY_MAX),
				normalizedName: normCat.slice(0, FIELD_LIMITS.CATEGORY_MAX),
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		}
		const normComp = normalizeText(companyName);
		if (normComp && !seenComps.has(normComp)) {
			seenComps.add(normComp);
			const compId = makeSafeId("comp", currentUid.slice(0, 12), normComp.slice(0, 40));
			batch.set(doc(db, "companies", compId), {
				id: compId,
				userId: currentUid,
				name: sanitizeString(companyName, FIELD_LIMITS.COMPANY_MAX),
				normalizedName: normComp.slice(0, FIELD_LIMITS.COMPANY_MAX),
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		}
		const cleanUnit = sanitizeString(unitName.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
		const normUnit = normalizeText(cleanUnit);
		if (normUnit && !seenUnits.has(normUnit)) {
			seenUnits.add(normUnit);
			const unitId = makeSafeId("unit", currentUid.slice(0, 12), normUnit.slice(0, 24));
			batch.set(doc(db, "units", unitId), {
				id: unitId,
				userId: currentUid,
				name: cleanUnit,
				isDefault: false,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		}
	};
	const createProduct = async (input) => {
		if (!uid) throw new Error("User must be signed in.");
		const cleanName = sanitizeString(input.name, FIELD_LIMITS.NAME_MAX);
		const cleanCategory = sanitizeString(input.category, FIELD_LIMITS.CATEGORY_MAX);
		const cleanCompany = sanitizeString(input.company, FIELD_LIMITS.COMPANY_MAX);
		const cleanUnit = sanitizeString(input.unit.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
		const cleanBarcode = input.barcode ? sanitizeString(input.barcode, FIELD_LIMITS.BARCODE_MAX) : "";
		const minStock = Math.max(0, Number(input.minStock) || 0);
		const initialStock = Math.max(0, Number(input.initialStock) || 0);
		const dup = findDuplicateProduct({
			name: cleanName,
			category: cleanCategory,
			company: cleanCompany,
			unit: cleanUnit,
			barcode: cleanBarcode
		}, products);
		if (dup) throw new Error(`Duplicate product detected: matches existing "${dup.conflictProduct.name}" (${dup.conflictProduct.company}).`);
		const productId = generateRandomId("prod");
		const today = getTodayDateStr();
		const batch = writeBatch(db);
		const productPayload = {
			id: productId,
			userId: uid,
			...cleanBarcode ? { barcode: cleanBarcode } : {},
			name: cleanName,
			normalizedName: normalizeText(cleanName).slice(0, FIELD_LIMITS.NAME_MAX),
			category: cleanCategory,
			company: cleanCompany,
			unit: cleanUnit,
			minStock,
			currentStock: initialStock,
			createdDate: today,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		};
		batch.set(doc(db, "products", productId), productPayload);
		const dsId = makeDailyStockDocId(uid, today, productId);
		batch.set(doc(db, "dailyStock", dsId), {
			id: dsId,
			userId: uid,
			productId,
			date: today,
			unit: cleanUnit,
			openingStock: initialStock,
			stockIn: 0,
			stockOut: 0,
			adjustmentNet: 0,
			closingStock: initialStock,
			isClosed: false,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		const seenCats = new Set(categories.map((c) => c.normalizedName));
		const seenComps = new Set(companies.map((c) => c.normalizedName));
		const seenUnits = new Set(units.map((u) => normalizeText(u.name)));
		ensureDimensionRecordsInBatch(batch, uid, cleanCategory, cleanCompany, cleanUnit, seenCats, seenComps, seenUnits);
		const logId = generateRandomId("log");
		batch.set(doc(db, "auditLogs", logId), {
			id: logId,
			userId: uid,
			entityType: "PRODUCT",
			entityId: productId,
			action: "CREATE_PRODUCT",
			summary: sanitizeString(`Created product "${cleanName}" (${cleanCompany}, ${cleanUnit})`, FIELD_LIMITS.SUMMARY_MAX),
			date: today,
			createdAt: serverTimestamp()
		});
		try {
			await batch.commit();
			return productPayload;
		} catch (error) {
			handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
		}
	};
	const updateProduct = async (productId, updates) => {
		if (!uid) throw new Error("User must be signed in.");
		if (!products.find((p) => p.id === productId)) throw new Error("Product not found.");
		const cleanName = sanitizeString(updates.name, FIELD_LIMITS.NAME_MAX);
		const cleanCategory = sanitizeString(updates.category, FIELD_LIMITS.CATEGORY_MAX);
		const cleanCompany = sanitizeString(updates.company, FIELD_LIMITS.COMPANY_MAX);
		const cleanUnit = sanitizeString(updates.unit.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
		const cleanBarcode = updates.barcode ? sanitizeString(updates.barcode, FIELD_LIMITS.BARCODE_MAX) : "";
		const minStock = Math.max(0, Number(updates.minStock) || 0);
		const dup = findDuplicateProduct({
			name: cleanName,
			category: cleanCategory,
			company: cleanCompany,
			unit: cleanUnit,
			barcode: cleanBarcode,
			excludeId: productId
		}, products);
		if (dup) throw new Error(`Conflicts with existing product "${dup.conflictProduct.name}".`);
		const batch = writeBatch(db);
		batch.update(doc(db, "products", productId), {
			barcode: cleanBarcode,
			name: cleanName,
			normalizedName: normalizeText(cleanName).slice(0, FIELD_LIMITS.NAME_MAX),
			category: cleanCategory,
			company: cleanCompany,
			unit: cleanUnit,
			minStock,
			updatedAt: serverTimestamp()
		});
		const seenCats = new Set(categories.map((c) => c.normalizedName));
		const seenComps = new Set(companies.map((c) => c.normalizedName));
		const seenUnits = new Set(units.map((u) => normalizeText(u.name)));
		ensureDimensionRecordsInBatch(batch, uid, cleanCategory, cleanCompany, cleanUnit, seenCats, seenComps, seenUnits);
		const logId = generateRandomId("log");
		batch.set(doc(db, "auditLogs", logId), {
			id: logId,
			userId: uid,
			entityType: "PRODUCT",
			entityId: productId,
			action: "UPDATE_PRODUCT",
			summary: sanitizeString(`Updated product "${cleanName}" metadata`, FIELD_LIMITS.SUMMARY_MAX),
			date: getTodayDateStr(),
			createdAt: serverTimestamp()
		});
		try {
			await batch.commit();
		} catch (error) {
			handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
		}
	};
	const deleteProduct = async (productId) => {
		if (!uid) throw new Error("User must be signed in.");
		const existing = products.find((p) => p.id === productId);
		if (!existing) return;
		if (transactions.some((t) => t.productId === productId)) throw new Error("Cannot delete a product with recorded stock transactions. Audit history must be preserved.");
		try {
			await deleteDoc(doc(db, "products", productId));
			const logId = generateRandomId("log");
			await setDoc(doc(db, "auditLogs", logId), {
				id: logId,
				userId: uid,
				entityType: "PRODUCT",
				entityId: productId,
				action: "DELETE_PRODUCT",
				summary: sanitizeString(`Deleted unused product "${existing.name}"`, FIELD_LIMITS.SUMMARY_MAX),
				date: getTodayDateStr(),
				createdAt: serverTimestamp()
			});
		} catch (error) {
			handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
		}
	};
	const bulkImportProducts = async (rows) => {
		if (!uid) throw new Error("User must be signed in.");
		const validRows = rows.filter((r) => r.status === "VALID" || r.status === "DUPLICATE" && r.resolution === "KEEP_EDITED");
		if (validRows.length === 0) return 0;
		const today = getTodayDateStr();
		const seenCats = new Set(categories.map((c) => c.normalizedName));
		const seenComps = new Set(companies.map((c) => c.normalizedName));
		const seenUnits = new Set(units.map((u) => normalizeText(u.name)));
		const chunkSize = 100;
		let importedCount = 0;
		for (let i = 0; i < validRows.length; i += chunkSize) {
			const chunk = validRows.slice(i, i + chunkSize);
			const batch = writeBatch(db);
			for (const r of chunk) {
				const productId = generateRandomId("prod");
				const cleanName = sanitizeString(r.name, FIELD_LIMITS.NAME_MAX);
				const cleanCategory = sanitizeString(r.category, FIELD_LIMITS.CATEGORY_MAX);
				const cleanCompany = sanitizeString(r.company, FIELD_LIMITS.COMPANY_MAX);
				const cleanUnit = sanitizeString(r.unit.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
				const cleanBarcode = r.barcode ? sanitizeString(r.barcode, FIELD_LIMITS.BARCODE_MAX) : "";
				const openingQty = Math.max(0, Number(r.openingStock) || 0);
				batch.set(doc(db, "products", productId), {
					id: productId,
					userId: uid,
					...cleanBarcode ? { barcode: cleanBarcode } : {},
					name: cleanName,
					normalizedName: normalizeText(cleanName).slice(0, FIELD_LIMITS.NAME_MAX),
					category: cleanCategory,
					company: cleanCompany,
					unit: cleanUnit,
					minStock: Math.max(0, Number(r.minStock) || 0),
					currentStock: openingQty,
					createdDate: today,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
				const dsId = makeDailyStockDocId(uid, today, productId);
				batch.set(doc(db, "dailyStock", dsId), {
					id: dsId,
					userId: uid,
					productId,
					date: today,
					unit: cleanUnit,
					openingStock: openingQty,
					stockIn: 0,
					stockOut: 0,
					adjustmentNet: 0,
					closingStock: openingQty,
					isClosed: false,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
				ensureDimensionRecordsInBatch(batch, uid, cleanCategory, cleanCompany, cleanUnit, seenCats, seenComps, seenUnits);
				importedCount += 1;
			}
			const logId = generateRandomId("log");
			batch.set(doc(db, "auditLogs", logId), {
				id: logId,
				userId: uid,
				entityType: "IMPORT",
				entityId: generateRandomId("imp"),
				action: "EXCEL_IMPORT",
				summary: sanitizeString(`Imported ${chunk.length} products from Excel workbook`, FIELD_LIMITS.SUMMARY_MAX),
				date: today,
				createdAt: serverTimestamp()
			});
			try {
				await batch.commit();
			} catch (error) {
				handleFirestoreError(error, OperationType.WRITE, "products");
			}
		}
		return importedCount;
	};
	const submitStockBatch = async ({ type, items, date, note, reference }) => {
		if (!uid) throw new Error("User must be signed in.");
		if (items.length === 0) throw new Error("No items in batch.");
		if (closingReports.find((r) => r.date === date && r.status === "CLOSED")) throw new Error(`Day ${date} is already closed. Use Authorized Historical Correction from Stock Overview or Daily Closing.`);
		const batchId = generateRandomId("batch");
		const nowTime = getCurrentTimeStr();
		const cleanNote = note ? sanitizeString(note, FIELD_LIMITS.NOTE_MAX) : "";
		const cleanRef = reference ? sanitizeString(reference, FIELD_LIMITS.REFERENCE_MAX) : batchId.slice(0, 14).toUpperCase();
		try {
			await runTransaction(db, async (tx) => {
				const reads = await Promise.all(items.map(async (item) => {
					const pRef = doc(db, "products", item.product.id);
					const dsId = makeDailyStockDocId(uid, date, item.product.id);
					const dsRef = doc(db, "dailyStock", dsId);
					const [pSnap, dsSnap] = await Promise.all([tx.get(pRef), tx.get(dsRef)]);
					return {
						item,
						pRef,
						pSnap,
						dsRef,
						dsId,
						dsSnap
					};
				}));
				for (const r of reads) {
					if (!r.pSnap.exists()) throw new Error(`Product "${r.item.product.name}" no longer exists.`);
					const prodData = r.pSnap.data();
					if (r.item.quantity <= 0 || !Number.isFinite(r.item.quantity)) throw new Error(`Invalid quantity for "${prodData.name}".`);
					if (type === "OUT") {
						if (prodData.currentStock <= 0) throw new Error(`"${prodData.name}" has zero stock and cannot be issued.`);
						if (r.item.quantity > prodData.currentStock) throw new Error(`Stock Out for "${prodData.name}" (${r.item.quantity} ${prodData.unit}) exceeds available stock (${prodData.currentStock} ${prodData.unit}).`);
					}
					if (r.dsSnap.exists() && r.dsSnap.data().isClosed) throw new Error(`"${prodData.name}" is already closed for ${date}.`);
				}
				for (const r of reads) {
					const prodData = r.pSnap.data();
					const qty = r.item.quantity;
					const prevBalance = prodData.currentStock;
					const newBalance = type === "IN" ? prevBalance + qty : prevBalance - qty;
					tx.update(r.pRef, {
						currentStock: newBalance,
						updatedAt: serverTimestamp()
					});
					if (r.dsSnap.exists()) {
						const ds = r.dsSnap.data();
						const newIn = type === "IN" ? ds.stockIn + qty : ds.stockIn;
						const newOut = type === "OUT" ? ds.stockOut + qty : ds.stockOut;
						const newClosing = ds.openingStock + newIn - newOut + ds.adjustmentNet;
						if (newClosing < 0) throw new Error(`Resulting closing stock for "${prodData.name}" on ${date} cannot be negative.`);
						tx.update(r.dsRef, {
							stockIn: newIn,
							stockOut: newOut,
							closingStock: newClosing,
							updatedAt: serverTimestamp()
						});
					} else {
						const openingStock = computeProductSnapshotForDate(prodData, date, dailyIndex).openingStock;
						const stockIn = type === "IN" ? qty : 0;
						const stockOut = type === "OUT" ? qty : 0;
						const closingStock = openingStock + stockIn - stockOut;
						if (closingStock < 0) throw new Error(`Resulting closing stock for "${prodData.name}" on ${date} cannot be negative.`);
						tx.set(r.dsRef, {
							id: r.dsId,
							userId: uid,
							productId: prodData.id,
							date,
							unit: prodData.unit,
							openingStock,
							stockIn,
							stockOut,
							adjustmentNet: 0,
							closingStock,
							isClosed: false,
							createdAt: serverTimestamp(),
							updatedAt: serverTimestamp()
						});
					}
					const txId = generateRandomId("tx");
					tx.set(doc(db, "stockTransactions", txId), {
						id: txId,
						userId: uid,
						batchId,
						productId: prodData.id,
						type,
						quantity: qty,
						unit: prodData.unit,
						previousBalance: prevBalance,
						newBalance,
						date,
						time: nowTime,
						...cleanNote ? { note: cleanNote } : {},
						reference: cleanRef,
						isReversed: false,
						createdAt: serverTimestamp(),
						updatedAt: serverTimestamp()
					});
				}
				const logId = generateRandomId("log");
				tx.set(doc(db, "auditLogs", logId), {
					id: logId,
					userId: uid,
					entityType: "TRANSACTION_BATCH",
					entityId: batchId,
					action: type === "IN" ? "STOCK_IN" : "STOCK_OUT",
					summary: sanitizeString(`${type === "IN" ? "Stock In" : "Stock Out"} batch (${items.length} products) on ${date}`, FIELD_LIMITS.SUMMARY_MAX),
					date,
					createdAt: serverTimestamp()
				});
			});
			return batchId;
		} catch (error) {
			if (error instanceof Error && !error.message.includes("permission")) throw error;
			handleFirestoreError(error, OperationType.WRITE, "stockTransactions");
		}
	};
	const submitPhysicalCount = async ({ productId, date, physicalQuantity, reason, applyAdjustment }) => {
		if (!uid) throw new Error("User must be signed in.");
		if (!products.find((p) => p.id === productId)) throw new Error("Product not found.");
		const cleanQty = Math.max(0, Number(physicalQuantity));
		const cleanReason = sanitizeString(reason || "Physical stock verification", FIELD_LIMITS.NOTE_MAX);
		try {
			await runTransaction(db, async (tx) => {
				const pRef = doc(db, "products", productId);
				const dsId = makeDailyStockDocId(uid, date, productId);
				const dsRef = doc(db, "dailyStock", dsId);
				const [pSnap, dsSnap] = await Promise.all([tx.get(pRef), tx.get(dsRef)]);
				if (!pSnap.exists()) throw new Error("Product not found.");
				const pData = pSnap.data();
				const snap = computeProductSnapshotForDate(pData, date, dailyIndex);
				const systemQty = dsSnap.exists() ? dsSnap.data().closingStock : snap.closingStock;
				const difference = cleanQty - systemQty;
				const status = difference === 0 ? "Matched" : difference < 0 ? "Shortage" : "Excess";
				const countId = generateRandomId("pc");
				tx.set(doc(db, "physicalCounts", countId), {
					id: countId,
					userId: uid,
					productId,
					date,
					unit: pData.unit,
					systemQuantity: systemQty,
					physicalQuantity: cleanQty,
					difference,
					status,
					reason: cleanReason,
					applied: applyAdjustment && difference !== 0,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
				if (applyAdjustment && difference !== 0) {
					const newProdStock = Math.max(0, pData.currentStock + difference);
					tx.update(pRef, {
						currentStock: newProdStock,
						updatedAt: serverTimestamp()
					});
					if (dsSnap.exists()) {
						const ds = dsSnap.data();
						const newAdj = ds.adjustmentNet + difference;
						const newClosing = ds.openingStock + ds.stockIn - ds.stockOut + newAdj;
						tx.update(dsRef, {
							adjustmentNet: newAdj,
							closingStock: Math.max(0, newClosing),
							updatedAt: serverTimestamp()
						});
					} else tx.set(dsRef, {
						id: dsId,
						userId: uid,
						productId,
						date,
						unit: pData.unit,
						openingStock: snap.openingStock,
						stockIn: 0,
						stockOut: 0,
						adjustmentNet: difference,
						closingStock: Math.max(0, snap.openingStock + difference),
						isClosed: false,
						createdAt: serverTimestamp(),
						updatedAt: serverTimestamp()
					});
					const adjId = generateRandomId("adj");
					tx.set(doc(db, "stockAdjustments", adjId), {
						id: adjId,
						userId: uid,
						productId,
						date,
						unit: pData.unit,
						previousQuantity: systemQty,
						newQuantity: cleanQty,
						delta: difference,
						reason: cleanReason,
						source: "PHYSICAL_COUNT",
						createdAt: serverTimestamp()
					});
					const txId = generateRandomId("tx");
					tx.set(doc(db, "stockTransactions", txId), {
						id: txId,
						userId: uid,
						batchId: countId,
						productId,
						type: "ADJUSTMENT",
						quantity: Math.abs(difference),
						unit: pData.unit,
						previousBalance: systemQty,
						newBalance: cleanQty,
						date,
						time: getCurrentTimeStr(),
						note: cleanReason,
						reference: `PC-${difference > 0 ? "+" : ""}${difference}`,
						isReversed: false,
						createdAt: serverTimestamp(),
						updatedAt: serverTimestamp()
					});
				}
				const logId = generateRandomId("log");
				tx.set(doc(db, "auditLogs", logId), {
					id: logId,
					userId: uid,
					entityType: "PHYSICAL_COUNT",
					entityId: countId,
					action: applyAdjustment && difference !== 0 ? "PHYSICAL_ADJUSTMENT_APPLIED" : "PHYSICAL_COUNT_LOGGED",
					summary: sanitizeString(`Physical count for "${pData.name}" on ${date}: System ${systemQty}, Physical ${cleanQty} (${status})`, FIELD_LIMITS.SUMMARY_MAX),
					date,
					createdAt: serverTimestamp()
				});
			});
		} catch (error) {
			if (error instanceof Error && !error.message.includes("permission")) throw error;
			handleFirestoreError(error, OperationType.WRITE, "physicalCounts");
		}
	};
	const finalizeDailyClosing = async (date, note) => {
		if (!uid) throw new Error("User must be signed in.");
		const activeProducts = products.filter((p) => p.createdDate <= date);
		const dayTxCount = transactions.filter((t) => t.date === date && !t.isReversed).length;
		const dayCounts = physicalCounts.filter((c) => c.date === date);
		const diffCount = dayCounts.filter((c) => c.difference !== 0).length;
		const chunkSize = 350;
		for (let i = 0; i < activeProducts.length; i += chunkSize) {
			const chunk = activeProducts.slice(i, i + chunkSize);
			const batch = writeBatch(db);
			for (const product of chunk) {
				const snap = computeProductSnapshotForDate(product, date, dailyIndex);
				const dsId = makeDailyStockDocId(uid, date, product.id);
				const dsRef = doc(db, "dailyStock", dsId);
				if ((dailyIndex.get(product.id) || []).find((r) => r.date === date)) batch.update(dsRef, {
					isClosed: true,
					closingStock: snap.closingStock,
					updatedAt: serverTimestamp()
				});
				else batch.set(dsRef, {
					id: dsId,
					userId: uid,
					productId: product.id,
					date,
					unit: product.unit,
					openingStock: snap.openingStock,
					stockIn: 0,
					stockOut: 0,
					adjustmentNet: 0,
					closingStock: snap.closingStock,
					isClosed: true,
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
			}
			try {
				await batch.commit();
			} catch (error) {
				handleFirestoreError(error, OperationType.WRITE, "dailyStock");
			}
		}
		const reportId = makeClosingReportDocId(uid, date);
		const existingReport = closingReports.find((r) => r.id === reportId);
		const batch = writeBatch(db);
		const cleanNote = note ? sanitizeString(note, FIELD_LIMITS.NOTE_MAX) : "";
		if (existingReport) batch.update(doc(db, "closingReports", reportId), {
			totalProducts: activeProducts.length,
			totalTransactions: dayTxCount,
			physicalCheckedCount: dayCounts.length,
			differenceCount: diffCount,
			status: "CLOSED",
			...cleanNote ? { note: cleanNote } : {},
			updatedAt: serverTimestamp()
		});
		else batch.set(doc(db, "closingReports", reportId), {
			id: reportId,
			userId: uid,
			date,
			totalProducts: activeProducts.length,
			totalTransactions: dayTxCount,
			physicalCheckedCount: dayCounts.length,
			differenceCount: diffCount,
			status: "CLOSED",
			...cleanNote ? { note: cleanNote } : {},
			closedAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		const logId = generateRandomId("log");
		batch.set(doc(db, "auditLogs", logId), {
			id: logId,
			userId: uid,
			entityType: "CLOSING_REPORT",
			entityId: reportId,
			action: "DAILY_CLOSING",
			summary: sanitizeString(`Closed register for ${date}: ${activeProducts.length} products carried forward to next day opening`, FIELD_LIMITS.SUMMARY_MAX),
			date,
			createdAt: serverTimestamp()
		});
		try {
			await batch.commit();
		} catch (error) {
			handleFirestoreError(error, OperationType.WRITE, `closingReports/${reportId}`);
		}
	};
	const applyHistoricalCorrection = async ({ date, productId, newQuantityForDay, mode, transactionId, reason }) => {
		if (!uid) throw new Error("User must be signed in.");
		if (!products.find((p) => p.id === productId)) throw new Error("Product not found.");
		const cleanReason = sanitizeString(reason, FIELD_LIMITS.NOTE_MAX);
		if (!cleanReason) throw new Error("Correction reason is required.");
		const affectedFutureRecords = [...dailyIndex.get(productId) || []].sort((a, b) => a.date.localeCompare(b.date)).filter((r) => r.date > date);
		try {
			await runTransaction(db, async (tx) => {
				const pRef = doc(db, "products", productId);
				const dsId = makeDailyStockDocId(uid, date, productId);
				const dsRef = doc(db, "dailyStock", dsId);
				const reportId = makeClosingReportDocId(uid, date);
				const reportRef = doc(db, "closingReports", reportId);
				const [pSnap, dsSnap, reportSnap, txSnap] = await Promise.all([
					tx.get(pRef),
					tx.get(dsRef),
					tx.get(reportRef),
					transactionId ? tx.get(doc(db, "stockTransactions", transactionId)) : Promise.resolve(null)
				]);
				const futureSnaps = await Promise.all(affectedFutureRecords.map((rec) => tx.get(doc(db, "dailyStock", rec.id))));
				if (!pSnap.exists()) throw new Error("Product not found.");
				const pData = pSnap.data();
				const currentSnap = computeProductSnapshotForDate(pData, date, dailyIndex);
				let targetClosing = Math.max(0, Number(newQuantityForDay));
				let newStockIn = currentSnap.stockIn;
				let newStockOut = currentSnap.stockOut;
				let newAdjNet = currentSnap.adjustmentNet;
				const opening = currentSnap.openingStock;
				if (mode === "REVERSE_TRANSACTION" && txSnap && txSnap.exists()) {
					const oldTx = txSnap.data();
					if (oldTx.isReversed) throw new Error("This transaction has already been reversed.");
					if (oldTx.type === "IN") newStockIn = Math.max(0, newStockIn - oldTx.quantity);
					else if (oldTx.type === "OUT") newStockOut = Math.max(0, newStockOut - oldTx.quantity);
					targetClosing = opening + newStockIn - newStockOut + newAdjNet;
					if (targetClosing < 0) throw new Error("Reversing this transaction would result in negative stock.");
					tx.update(txSnap.ref, {
						isReversed: true,
						note: sanitizeString(`REVERSED: ${cleanReason}`, FIELD_LIMITS.NOTE_MAX),
						updatedAt: serverTimestamp()
					});
				} else {
					const delta = targetClosing - currentSnap.closingStock;
					newAdjNet = currentSnap.adjustmentNet + delta;
				}
				const previousDayClosing = currentSnap.closingStock;
				const deltaApplied = targetClosing - previousDayClosing;
				if (dsSnap.exists()) tx.update(dsRef, {
					stockIn: newStockIn,
					stockOut: newStockOut,
					adjustmentNet: newAdjNet,
					closingStock: targetClosing,
					updatedAt: serverTimestamp()
				});
				else tx.set(dsRef, {
					id: dsId,
					userId: uid,
					productId,
					date,
					unit: pData.unit,
					openingStock: opening,
					stockIn: newStockIn,
					stockOut: newStockOut,
					adjustmentNet: newAdjNet,
					closingStock: targetClosing,
					isClosed: reportSnap.exists(),
					createdAt: serverTimestamp(),
					updatedAt: serverTimestamp()
				});
				let rollingClosing = targetClosing;
				for (const fSnap of futureSnaps) {
					if (!fSnap.exists()) continue;
					const fData = fSnap.data();
					const nextClosing = rollingClosing + fData.stockIn - fData.stockOut + fData.adjustmentNet;
					if (nextClosing < 0) throw new Error(`Historical correction causes negative stock on ${fData.date}. Please adjust subsequent transactions first.`);
					tx.update(fSnap.ref, {
						openingStock: rollingClosing,
						closingStock: nextClosing,
						updatedAt: serverTimestamp()
					});
					rollingClosing = nextClosing;
				}
				tx.update(pRef, {
					currentStock: rollingClosing,
					updatedAt: serverTimestamp()
				});
				if (reportSnap.exists()) tx.update(reportRef, {
					status: "REOPENED_CORRECTED",
					note: sanitizeString(`Corrected: ${cleanReason}`, FIELD_LIMITS.NOTE_MAX),
					updatedAt: serverTimestamp()
				});
				const adjId = generateRandomId("adj");
				tx.set(doc(db, "stockAdjustments", adjId), {
					id: adjId,
					userId: uid,
					productId,
					date,
					unit: pData.unit,
					previousQuantity: previousDayClosing,
					newQuantity: targetClosing,
					delta: deltaApplied,
					reason: cleanReason,
					source: "HISTORICAL_CORRECTION",
					createdAt: serverTimestamp()
				});
				const logId = generateRandomId("log");
				tx.set(doc(db, "auditLogs", logId), {
					id: logId,
					userId: uid,
					entityType: "HISTORICAL_CORRECTION",
					entityId: productId,
					action: mode,
					summary: sanitizeString(`Historical correction on ${date} for "${pData.name}": ${previousDayClosing} -> ${targetClosing} ${pData.unit} (${affectedFutureRecords.length} subsequent days recalculated). Reason: ${cleanReason}`, FIELD_LIMITS.SUMMARY_MAX),
					date,
					createdAt: serverTimestamp()
				});
			});
		} catch (error) {
			if (error instanceof Error && !error.message.includes("permission")) throw error;
			handleFirestoreError(error, OperationType.WRITE, `dailyStock/${date}`);
		}
	};
	const addCategory = async (name) => {
		if (!uid) return;
		const clean = sanitizeString(name, FIELD_LIMITS.CATEGORY_MAX);
		const norm = normalizeText(clean);
		if (!norm) return;
		const id = makeSafeId("cat", uid.slice(0, 12), norm.slice(0, 40));
		try {
			await setDoc(doc(db, "categories", id), {
				id,
				userId: uid,
				name: clean,
				normalizedName: norm,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		} catch (error) {
			handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
		}
	};
	const deleteCategory = async (id) => {
		try {
			await deleteDoc(doc(db, "categories", id));
		} catch (error) {
			handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
		}
	};
	const addCompany = async (name) => {
		if (!uid) return;
		const clean = sanitizeString(name, FIELD_LIMITS.COMPANY_MAX);
		const norm = normalizeText(clean);
		if (!norm) return;
		const id = makeSafeId("comp", uid.slice(0, 12), norm.slice(0, 40));
		try {
			await setDoc(doc(db, "companies", id), {
				id,
				userId: uid,
				name: clean,
				normalizedName: norm,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		} catch (error) {
			handleFirestoreError(error, OperationType.CREATE, `companies/${id}`);
		}
	};
	const deleteCompany = async (id) => {
		try {
			await deleteDoc(doc(db, "companies", id));
		} catch (error) {
			handleFirestoreError(error, OperationType.DELETE, `companies/${id}`);
		}
	};
	const addCustomUnit = async (name) => {
		if (!uid) return;
		const clean = sanitizeString(name.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
		if (!clean) return;
		const id = makeSafeId("unit", uid.slice(0, 12), normalizeText(clean).slice(0, 24));
		try {
			await setDoc(doc(db, "units", id), {
				id,
				userId: uid,
				name: clean,
				isDefault: false,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		} catch (error) {
			handleFirestoreError(error, OperationType.CREATE, `units/${id}`);
		}
	};
	const deleteCustomUnit = async (id) => {
		try {
			await deleteDoc(doc(db, "units", id));
		} catch (error) {
			handleFirestoreError(error, OperationType.DELETE, `units/${id}`);
		}
	};
	const updateSettings = async (updates) => {
		if (!uid) return;
		try {
			await updateDoc(doc(db, "settings", uid), {
				businessName: sanitizeString(updates.businessName, FIELD_LIMITS.BUSINESS_NAME_MAX),
				dateFormat: updates.dateFormat,
				defaultMinStock: Math.max(0, Number(updates.defaultMinStock) || 0),
				updatedAt: serverTimestamp()
			});
			await updateDoc(doc(db, "users", uid), {
				businessName: sanitizeString(updates.businessName, FIELD_LIMITS.BUSINESS_NAME_MAX),
				updatedAt: serverTimestamp()
			});
			await refreshProfile();
		} catch (error) {
			handleFirestoreError(error, OperationType.UPDATE, `settings/${uid}`);
		}
	};
	const setOpeningStocksBatch = async (date, entries) => {
		if (!uid) throw new Error("User must be signed in.");
		if (entries.length === 0) return;
		if (closingReports.find((r) => r.date === date && r.status === "CLOSED")) throw new Error(`Day ${date} is closed. Use Action → Correct to adjust historical balances.`);
		try {
			await runTransaction(db, async (tx) => {
				const prepared = await Promise.all(entries.map(async (entry) => {
					const pRef = doc(db, "products", entry.productId);
					const dsId = makeDailyStockDocId(uid, date, entry.productId);
					const dsRef = doc(db, "dailyStock", dsId);
					const futureRecords = [...dailyIndex.get(entry.productId) || []].filter((r) => r.date > date).sort((a, b) => a.date.localeCompare(b.date));
					const [pSnap, dsSnap, ...futureSnaps] = await Promise.all([
						tx.get(pRef),
						tx.get(dsRef),
						...futureRecords.map((fr) => tx.get(doc(db, "dailyStock", fr.id)))
					]);
					return {
						entry,
						pRef,
						pSnap,
						dsRef,
						dsId,
						dsSnap,
						futureSnaps
					};
				}));
				for (const row of prepared) {
					if (!row.pSnap.exists()) continue;
					const pData = row.pSnap.data();
					const newOpening = Math.max(0, Number(row.entry.openingStock) || 0);
					const currentSnap = computeProductSnapshotForDate(pData, date, dailyIndex);
					const stockIn = row.dsSnap.exists() ? row.dsSnap.data().stockIn : currentSnap.stockIn;
					const stockOut = row.dsSnap.exists() ? row.dsSnap.data().stockOut : currentSnap.stockOut;
					const adjustmentNet = row.dsSnap.exists() ? row.dsSnap.data().adjustmentNet : currentSnap.adjustmentNet;
					const newClosing = newOpening + stockIn - stockOut + adjustmentNet;
					if (newClosing < 0) throw new Error(`Opening stock ${newOpening} for "${pData.name}" causes negative closing after ${stockOut} Stock Out.`);
					if (row.dsSnap.exists()) tx.update(row.dsRef, {
						openingStock: newOpening,
						closingStock: newClosing,
						updatedAt: serverTimestamp()
					});
					else tx.set(row.dsRef, {
						id: row.dsId,
						userId: uid,
						productId: pData.id,
						date,
						unit: pData.unit,
						openingStock: newOpening,
						stockIn,
						stockOut,
						adjustmentNet,
						closingStock: newClosing,
						isClosed: false,
						createdAt: serverTimestamp(),
						updatedAt: serverTimestamp()
					});
					let rollingClosing = newClosing;
					for (const fSnap of row.futureSnaps) {
						if (!fSnap.exists()) continue;
						const fData = fSnap.data();
						const nextClosing = rollingClosing + fData.stockIn - fData.stockOut + fData.adjustmentNet;
						if (nextClosing < 0) throw new Error(`Opening change for "${pData.name}" causes negative balance on ${fData.date}.`);
						tx.update(fSnap.ref, {
							openingStock: rollingClosing,
							closingStock: nextClosing,
							updatedAt: serverTimestamp()
						});
						rollingClosing = nextClosing;
					}
					tx.update(row.pRef, {
						currentStock: rollingClosing,
						updatedAt: serverTimestamp()
					});
				}
				const logId = generateRandomId("log");
				tx.set(doc(db, "auditLogs", logId), {
					id: logId,
					userId: uid,
					entityType: "OPENING_STOCK",
					entityId: generateRandomId("open"),
					action: "SET_OPENING_STOCK",
					summary: sanitizeString(`Updated Opening Stock for ${entries.length} products on ${date}`, FIELD_LIMITS.SUMMARY_MAX),
					date,
					createdAt: serverTimestamp()
				});
			});
		} catch (error) {
			if (error instanceof Error && !error.message.includes("permission")) throw error;
			handleFirestoreError(error, OperationType.WRITE, `dailyStock/${date}`);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InventoryContext.Provider, {
		value: {
			products,
			categories,
			companies,
			units,
			dailyStocks,
			dailyIndex,
			transactions,
			physicalCounts,
			adjustments,
			closingReports,
			auditLogs,
			loading,
			hasPendingSync,
			createProduct,
			updateProduct,
			deleteProduct,
			bulkImportProducts,
			submitStockBatch,
			submitPhysicalCount,
			finalizeDailyClosing,
			setOpeningStocksBatch,
			applyHistoricalCorrection,
			addCategory,
			deleteCategory,
			addCompany,
			deleteCompany,
			addCustomUnit,
			deleteCustomUnit,
			updateSettings
		},
		children
	});
};
function useInventory() {
	const ctx = (0, import_react.useContext)(InventoryContext);
	if (!ctx) throw new Error("useInventory must be used inside InventoryProvider");
	return ctx;
}
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// ../../@vite-plugin-pwa/virtual:pwa-register
var autoUpdateMode = "true";
var selfDestroying = "false";
var auto = autoUpdateMode === "true";
var autoDestroy = selfDestroying === "true";
function registerSW(options = {}) {
	const { immediate = false, onNeedReload, onNeedRefresh, onOfflineReady, onRegistered, onRegisteredSW, onRegisterError } = options;
	let wb;
	let registerPromise;
	let sendSkipWaitingMessage;
	const updateServiceWorker = async (_reloadPage = true) => {
		await registerPromise;
		if (!auto) sendSkipWaitingMessage?.();
	};
	async function register() {
		if ("serviceWorker" in navigator) {
			wb = await __vitePreload(async () => {
				const { Workbox } = await import("./workbox-window.prod.es5-CzJxx9q2.js");
				return { Workbox };
			}, []).then(({ Workbox }) => {
				return new Workbox("/sw.js", {
					scope: "/",
					type: "classic"
				});
			}).catch((e) => {
				onRegisterError?.(e);
			});
			if (!wb) return;
			sendSkipWaitingMessage = () => {
				wb?.messageSkipWaiting();
			};
			if (!autoDestroy) {
				if (auto) {
					wb.addEventListener("activated", (event) => {
						if (event.isUpdate || event.isExternal) {
							if (onNeedReload) onNeedReload();
							else window.location.reload();
						}
					});
					wb.addEventListener("installed", (event) => {
						if (!event.isUpdate) onOfflineReady?.();
					});
				} else {
					let onNeedRefreshCalled = false;
					const showSkipWaitingPrompt = () => {
						onNeedRefreshCalled = true;
						wb?.addEventListener("controlling", (event) => {
							if (event.isUpdate) {
								if (onNeedReload) onNeedReload();
								else window.location.reload();
							}
						});
						onNeedRefresh?.();
					};
					wb.addEventListener("installed", (event) => {
						if (typeof event.isUpdate === "undefined") {
							if (typeof event.isExternal !== "undefined") {
								if (event.isExternal) showSkipWaitingPrompt();
								else !onNeedRefreshCalled && onOfflineReady?.();
							} else !onNeedRefreshCalled && onOfflineReady?.();
						} else if (!event.isUpdate) onOfflineReady?.();
					});
					wb.addEventListener("waiting", showSkipWaitingPrompt);
				}
			}
			wb.register({ immediate }).then((r) => {
				if (onRegisteredSW) onRegisteredSW("/sw.js", r);
				else onRegistered?.(r);
			}).catch((e) => {
				onRegisterError?.(e);
			});
		}
	}
	registerPromise = register();
	return updateServiceWorker;
}
// node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback);
			const remove = async () => {
				const callbackId = await call;
				removeListener({
					eventName,
					callbackId
				}, callback);
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
// src/native/capacitorBridge.ts
function isNativeCapacitorApp() {
	try {
		return Capacitor.isNativePlatform();
	} catch {
		return false;
	}
}
async function initNativeCapacitorShell() {
	if (!isNativeCapacitorApp()) return () => {};
	const cleanups = [];
	try {
		const { StatusBar, Style } = await __vitePreload(async () => {
			const { StatusBar, Style } = await import("./esm-BeZpFrWD.js");
			return {
				StatusBar,
				Style
			};
		}, []);
		await StatusBar.setOverlaysWebView({ overlay: false });
		await StatusBar.setBackgroundColor({ color: "#0F172A" });
		await StatusBar.setStyle({ style: Style.Dark });
	} catch {}
	try {
		const { Keyboard } = await __vitePreload(async () => {
			const { Keyboard } = await import("./esm-d9mFuXAm.js");
			return { Keyboard };
		}, []);
		const showHandle = await Keyboard.addListener("keyboardWillShow", () => {
			document.documentElement.classList.add("keyboard-open");
		});
		const hideHandle = await Keyboard.addListener("keyboardWillHide", () => {
			document.documentElement.classList.remove("keyboard-open");
		});
		cleanups.push(() => {
			showHandle.remove();
			hideHandle.remove();
		});
	} catch {}
	try {
		const { App } = await __vitePreload(async () => {
			const { App } = await import("./esm-CoL4l3qK.js");
			return { App };
		}, []);
		const stateHandle = await App.addListener("appStateChange", ({ isActive }) => {
			if (isActive) window.dispatchEvent(new CustomEvent("smp:app-resumed"));
		});
		cleanups.push(() => {
			stateHandle.remove();
		});
	} catch {}
	return () => {
		cleanups.forEach((fn) => fn());
	};
}
async function hideNativeSplashScreen() {
	if (!isNativeCapacitorApp()) return;
	try {
		const { SplashScreen } = await __vitePreload(async () => {
			const { SplashScreen } = await import("./esm-JwxCj-Ry.js");
			return { SplashScreen };
		}, []);
		await SplashScreen.hide({ fadeOutDuration: 240 });
	} catch {}
}
async function registerAndroidBackHandler(handleBackNavigation) {
	if (!isNativeCapacitorApp()) return () => {};
	try {
		const { App } = await __vitePreload(async () => {
			const { App } = await import("./esm-CoL4l3qK.js");
			return { App };
		}, []);
		const listener = await App.addListener("backButton", ({ canGoBack }) => {
			if (handleBackNavigation()) return;
			if (canGoBack) {
				window.history.back();
				return;
			}
			App.exitApp();
		});
		return () => {
			listener.remove();
		};
	} catch {
		return () => {};
	}
}
// src/hooks/usePWAInstall.ts
var DISMISS_STORAGE_KEY = "smp_pwa_prompt_dismissed_v1";
var cachedDeferredPrompt = null;
var promptListeners = /* @__PURE__ */ new Set();
if (typeof window !== "undefined") {
	window.addEventListener("beforeinstallprompt", (e) => {
		e.preventDefault();
		cachedDeferredPrompt = e;
		promptListeners.forEach((cb) => cb(cachedDeferredPrompt));
	});
	window.addEventListener("appinstalled", () => {
		cachedDeferredPrompt = null;
		promptListeners.forEach((cb) => cb(null));
	});
}
function detectDevicePlatform() {
	if (typeof window === "undefined") return "desktop";
	const ua = window.navigator.userAgent.toLowerCase();
	const isIPadOS = window.navigator.platform === "MacIntel" && typeof window.navigator.maxTouchPoints === "number" && window.navigator.maxTouchPoints > 1;
	if (/iphone|ipad|ipod/.test(ua) || isIPadOS) return "ios";
	if (/android/.test(ua)) return "android";
	return "desktop";
}
function readDismissedState() {
	if (typeof window === "undefined") return false;
	try {
		return window.localStorage.getItem(DISMISS_STORAGE_KEY) === "1";
	} catch {
		return false;
	}
}
function usePWAInstall() {
	const nativeApp = isNativeCapacitorApp();
	const [deferredPrompt, setDeferredPrompt] = (0, import_react.useState)(() => cachedDeferredPrompt);
	const [isInstalled, setIsInstalled] = (0, import_react.useState)(nativeApp);
	const [platform, setPlatform] = (0, import_react.useState)(() => detectDevicePlatform());
	const [isInIframe, setIsInIframe] = (0, import_react.useState)(false);
	const [isDismissed, setIsDismissed] = (0, import_react.useState)(() => readDismissedState());
	const [needRefresh, setNeedRefresh] = (0, import_react.useState)(false);
	const [updateSwFn, setUpdateSwFn] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (nativeApp) {
			setIsInstalled(true);
			setIsInIframe(false);
			return;
		}
		const checkStandalone = () => window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
		setIsInstalled(checkStandalone());
		setPlatform(detectDevicePlatform());
		try {
			setIsInIframe(window.self !== window.top);
		} catch {
			setIsInIframe(true);
		}
		const syncPrompt = (ev) => setDeferredPrompt(ev);
		promptListeners.add(syncPrompt);
		if (cachedDeferredPrompt) setDeferredPrompt(cachedDeferredPrompt);
		const mediaQuery = window.matchMedia("(display-mode: standalone)");
		const handleDisplayChange = () => setIsInstalled(checkStandalone());
		mediaQuery.addEventListener("change", handleDisplayChange);
		const handleAppInstalled = () => {
			setIsInstalled(true);
			cachedDeferredPrompt = null;
			setDeferredPrompt(null);
		};
		window.addEventListener("appinstalled", handleAppInstalled);
		try {
			const updateSW = registerSW({
				onNeedRefresh() {
					setNeedRefresh(true);
				},
				onOfflineReady() {}
			});
			setUpdateSwFn(() => updateSW);
		} catch {}
		return () => {
			promptListeners.delete(syncPrompt);
			mediaQuery.removeEventListener("change", handleDisplayChange);
			window.removeEventListener("appinstalled", handleAppInstalled);
		};
	}, [nativeApp]);
	const install = async () => {
		const promptEvent = deferredPrompt || cachedDeferredPrompt;
		if (!promptEvent) return false;
		await promptEvent.prompt();
		const { outcome } = await promptEvent.userChoice;
		if (outcome === "accepted") {
			setIsInstalled(true);
			cachedDeferredPrompt = null;
			setDeferredPrompt(null);
			return true;
		}
		return false;
	};
	const dismissPrompt = () => {
		setIsDismissed(true);
		try {
			window.localStorage.setItem(DISMISS_STORAGE_KEY, "1");
		} catch {}
	};
	const applyUpdate = async () => {
		if (updateSwFn) {
			await updateSwFn(true);
			setNeedRefresh(false);
		} else window.location.reload();
	};
	return {
		isNativeApp: nativeApp,
		isInstallable: !nativeApp && !!(deferredPrompt || cachedDeferredPrompt),
		isInstalled,
		isIOS: platform === "ios",
		isAndroid: platform === "android",
		platform,
		isInIframe,
		isDismissed,
		dismissPrompt,
		needRefresh,
		install,
		applyUpdate
	};
}
function useOnlineStatus() {
	const [isOnline, setIsOnline] = (0, import_react.useState)(typeof navigator !== "undefined" ? navigator.onLine : true);
	(0, import_react.useEffect)(() => {
		const handleOnline = () => setIsOnline(true);
		const handleOffline = () => setIsOnline(false);
		window.addEventListener("online", handleOnline);
		window.addEventListener("offline", handleOffline);
		let removeCapNetwork = null;
		const syncNativeNetwork = async () => {
			if (!isNativeCapacitorApp()) return;
			try {
				const { Network } = await __vitePreload(async () => {
					const { Network } = await import("./esm-DkUcxCrQ.js");
					return { Network };
				}, []);
				const current = await Network.getStatus();
				setIsOnline(current.connected);
				const listener = await Network.addListener("networkStatusChange", (status) => {
					setIsOnline(status.connected);
				});
				removeCapNetwork = () => {
					listener.remove();
				};
			} catch {}
		};
		const handleResume = () => {
			setIsOnline(navigator.onLine);
			if (isNativeCapacitorApp()) __vitePreload(async () => {
				const { Network } = await import("./esm-DkUcxCrQ.js");
				return { Network };
			}, []).then(({ Network }) => Network.getStatus()).then((status) => setIsOnline(status.connected)).catch(() => {});
		};
		syncNativeNetwork();
		window.addEventListener("smp:app-resumed", handleResume);
		return () => {
			window.removeEventListener("online", handleOnline);
			window.removeEventListener("offline", handleOffline);
			window.removeEventListener("smp:app-resumed", handleResume);
			if (removeCapNetwork) removeCapNetwork();
		};
	}, []);
	return isOnline;
}
// src/config/appDistribution.ts
var APK_DOWNLOAD_CONFIG = {
	appName: "Stock Master Pro",
	packageId: "com.stockmasterpro.app",
	versionName: "1.0.0",
	apkFilename: "Stock-Master-Pro-v1.0.0-release.apk",
	apkUrl: "/downloads/Stock-Master-Pro-v1.0.0-release.apk"
};
// src/components/AndroidAPKDownloadButton.tsx
var AndroidAPKDownloadButton = ({ variant = "header" }) => {
	const [checking, setChecking] = (0, import_react.useState)(false);
	const [statusModalOpen, setStatusModalOpen] = (0, import_react.useState)(false);
	const [statusMessage, setStatusMessage] = (0, import_react.useState)(null);
	if (isNativeCapacitorApp()) return null;
	const handleDownloadApk = async () => {
		if (checking) return;
		setChecking(true);
		setStatusMessage(null);
		try {
			const response = await fetch(APK_DOWNLOAD_CONFIG.apkUrl, {
				method: "HEAD",
				cache: "no-store"
			});
			const isHtmlFallback = (response.headers.get("content-type") || "").toLowerCase().includes("text/html");
			if (!(response.ok && !isHtmlFallback)) {
				setStatusMessage(`The release APK binary (${APK_DOWNLOAD_CONFIG.apkFilename}) has not been built and uploaded to "${APK_DOWNLOAD_CONFIG.apkUrl}" yet.`);
				setStatusModalOpen(true);
				return;
			}
			const link = document.createElement("a");
			link.href = APK_DOWNLOAD_CONFIG.apkUrl;
			link.setAttribute("download", APK_DOWNLOAD_CONFIG.apkFilename);
			link.rel = "noopener noreferrer";
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);
		} catch {
			setStatusMessage(`Unable to verify the hosted APK file at "${APK_DOWNLOAD_CONFIG.apkUrl}". Build and host the signed release APK first before downloading.`);
			setStatusModalOpen(true);
		} finally {
			setChecking(false);
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: handleDownloadApk,
		disabled: checking,
		className: variant === "sidebar" ? "w-full flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0" : variant === "card" ? "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0" : "inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors whitespace-nowrap shrink-0",
		title: `Download ${APK_DOWNLOAD_CONFIG.apkFilename}`,
		children: [checking ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3.5 h-3.5 animate-spin shrink-0" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: variant === "header" ? "Download Android App" : "Download Android APK" })]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: statusModalOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: { opacity: 0 },
		animate: { opacity: 1 },
		exit: { opacity: 0 },
		transition: { duration: .16 },
		className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 overflow-y-auto",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
			initial: {
				opacity: 0,
				scale: .96,
				y: 10
			},
			animate: {
				opacity: 1,
				scale: 1,
				y: 0
			},
			exit: {
				opacity: 0,
				scale: .96,
				y: 10
			},
			transition: {
				duration: .2,
				ease: [
					.22,
					1,
					.36,
					1
				]
			},
			className: "w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/icon.svg",
						alt: "Stock Master Pro",
						className: "w-9 h-9 rounded-xl shrink-0 border border-slate-700"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "text-sm font-bold text-white truncate",
							children: "Android APK Release Status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-300 truncate font-mono-num",
							children: [
								APK_DOWNLOAD_CONFIG.packageId,
								" · v",
								APK_DOWNLOAD_CONFIG.versionName
							]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStatusModalOpen(false),
					className: "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800",
					"aria-label": "Close",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4 text-xs text-slate-700",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex items-start gap-2.5 text-amber-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleAlert, { className: "w-4 h-4 shrink-0 mt-0.5 text-amber-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: "Release APK Not Hosted Yet"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "leading-relaxed",
								children: statusMessage || `Build the signed APK with Android Studio / Gradle and place it at ${APK_DOWNLOAD_CONFIG.apkUrl} before downloading.`
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5 font-semibold text-slate-900",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Terminal, { className: "w-3.5 h-3.5 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "How to Enable Direct APK Download" })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
							className: "list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Build the signed APK locally:",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-900 font-mono-num",
										children: "npm run android:release"
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Copy the generated file to",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
										className: "px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-900 font-mono-num",
										children: ["public/downloads/", APK_DOWNLOAD_CONFIG.apkFilename]
									})
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
									"Redeploy to Netlify (or set",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-900 font-mono-num",
										children: "VITE_ANDROID_APK_URL"
									}),
									"). Once hosted, this button downloads the real ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
										className: "font-mono-num",
										children: ".apk"
									}),
									" file directly."
								] })
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 pt-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 text-[11px] text-emerald-700",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5" }), "HTML fallback downloads blocked"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setStatusModalOpen(false),
							className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Close" })]
						})]
					})
				]
			})]
		})
	}) })] });
};
// src/components/PWAInstallButton.tsx
var PWAInstallButton = ({ variant = "header" }) => {
	const { isInstallable, isInstalled, isIOS, isInIframe, needRefresh, install, applyUpdate } = usePWAInstall();
	const [showIOSGuide, setShowIOSGuide] = (0, import_react.useState)(false);
	const canShowInstall = !isInstalled && (isInstallable || isIOS);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		needRefresh && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: applyUpdate,
			className: "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-3.5 h-3.5" }), "Update Ready"]
		}),
		canShowInstall && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			onClick: () => {
				if (isInstallable) install();
				else if (isIOS) setShowIOSGuide(true);
			},
			className: variant === "sidebar" ? "w-full flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0" : variant === "card" ? "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0" : "inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0",
			children: isInstallable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install App" })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "w-3.5 h-3.5 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Add to Home Screen" })] })
		}),
		!isInstalled && !canShowInstall && isInIframe && variant === "card" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: typeof window !== "undefined" ? window.location.href : "/",
			target: "_blank",
			rel: "noopener noreferrer",
			className: "inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open App in Browser" })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: showIOSGuide && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
			initial: { opacity: 0 },
			animate: { opacity: 1 },
			exit: { opacity: 0 },
			transition: { duration: .16 },
			className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
				initial: {
					opacity: 0,
					scale: .96,
					y: 10
				},
				animate: {
					opacity: 1,
					scale: 1,
					y: 0
				},
				exit: {
					opacity: 0,
					scale: .96,
					y: 10
				},
				transition: {
					duration: .2,
					ease: [
						.22,
						1,
						.36,
						1
					]
				},
				className: "w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 bg-slate-900 text-white flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: "/icon.svg",
							alt: "Stock Master Pro",
							className: "w-10 h-10 rounded-xl shrink-0 border border-slate-700"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-bold text-white truncate",
								children: "Install on iPhone / iPad"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-300 truncate",
								children: "Safari Add to Home Screen"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setShowIOSGuide(false),
						className: "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800",
						"aria-label": "Close guide",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5 space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3 text-xs text-slate-700",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0",
									children: "1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "leading-relaxed",
									children: [
										"Open this link directly in ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-slate-900",
											children: "Safari"
										}),
										" on your iPhone or iPad."
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0",
									children: "2"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "leading-relaxed",
									children: [
										"Tap the ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "w-3.5 h-3.5 inline text-blue-600" }),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-slate-900",
											children: "Share"
										}),
										" button in Safari's toolbar."
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] font-bold flex items-center justify-center shrink-0",
									children: "3"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "leading-relaxed",
									children: [
										"Tap ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePlus, { className: "w-3.5 h-3.5 inline text-slate-900" }),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-slate-900",
											children: "Add to Home Screen"
										}),
										" →",
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-slate-900",
											children: "Add"
										}),
										". The app opens fullscreen from your Home Screen."
									]
								})]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShowIOSGuide(false),
							className: "flex-1 py-2.5 px-4 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50",
							children: "Close"
						}), isInIframe && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: typeof window !== "undefined" ? window.location.href : "/",
							target: "_blank",
							rel: "noopener noreferrer",
							className: "flex-[1.4] py-2.5 px-4 rounded-xl bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 inline-flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Open in Safari" })]
						})]
					})]
				})]
			})
		}) })
	] });
};
// src/components/AppShell.tsx
var NAV_ITEMS = [
	{
		id: "dashboard",
		label: "Dashboard",
		icon: LayoutDashboard
	},
	{
		id: "products",
		label: "Product Management",
		icon: Package
	},
	{
		id: "opening-stock",
		label: "Opening Stock",
		icon: Layers
	},
	{
		id: "stock-overview",
		label: "Stock Overview",
		icon: TableProperties
	},
	{
		id: "stock-in",
		label: "Stock In",
		icon: ArrowDownToLine
	},
	{
		id: "stock-out",
		label: "Stock Out",
		icon: ArrowUpFromLine
	},
	{
		id: "daily-closing",
		label: "Daily Closing",
		icon: CalendarCheck2
	},
	{
		id: "stock-history",
		label: "Stock History",
		icon: History
	},
	{
		id: "reports",
		label: "Reports",
		icon: FileChartColumn
	},
	{
		id: "settings",
		label: "Settings",
		icon: Settings
	}
];
var AppShell = ({ activeRoute, onNavigate, children }) => {
	const { user, profile, settings, logout } = useAuth();
	const { products, hasPendingSync } = useInventory();
	const { layoutMode, smoothAnimations } = useDevicePreferences();
	const isOnline = useOnlineStatus();
	const [mobileMenuOpen, setMobileMenuOpen] = (0, import_react.useState)(false);
	const [alertsOpen, setAlertsOpen] = (0, import_react.useState)(false);
	const today = getTodayDateStr();
	const businessName = settings?.businessName || profile?.businessName || "Stock Master Pro";
	const alertProducts = (0, import_react.useMemo)(() => products.filter((p) => p.currentStock <= p.minStock), [products]);
	const activeNav = NAV_ITEMS.find((n) => n.id === activeRoute) || NAV_ITEMS[0];
	const handleSelectRoute = (route) => {
		onNavigate(route);
		setMobileMenuOpen(false);
		setAlertsOpen(false);
	};
	const sidebarVisibilityClass = layoutMode === "mobile" ? "hidden" : layoutMode === "desktop" ? "hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0" : "hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0";
	const contentOffsetClass = layoutMode === "mobile" ? "" : layoutMode === "desktop" ? "md:pl-64" : "lg:pl-64";
	const menuButtonVisibilityClass = layoutMode === "mobile" ? "flex" : layoutMode === "desktop" ? "md:hidden flex" : "lg:hidden flex";
	const motionDuration = smoothAnimations ? .18 : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-slate-50 flex",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: `no-print ${sidebarVisibilityClass} bg-slate-900 text-slate-200 border-r border-slate-800`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "px-5 py-4 border-b border-slate-800 flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: "/icon.svg",
						alt: "Stock Master Pro",
						className: "w-9 h-9 rounded-xl shrink-0 border border-slate-700"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-sm font-bold tracking-tight text-white truncate",
							children: "Stock Master Pro"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-slate-400 truncate",
							children: businessName
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 overflow-y-auto px-3 py-4 space-y-1",
					children: NAV_ITEMS.map((item) => {
						const Icon = item.icon;
						const active = activeRoute === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => handleSelectRoute(item.id),
							className: `w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left whitespace-nowrap ${active ? "bg-blue-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "truncate",
								children: item.label
							})]
						}, item.id);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-4 border-t border-slate-800 space-y-2.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AndroidAPKDownloadButton, { variant: "sidebar" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "sidebar" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [
								user?.photoURL ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: user.photoURL,
									alt: user.displayName || "User avatar",
									referrerPolicy: "no-referrer",
									className: "w-8 h-8 rounded-full object-cover border border-slate-700 shrink-0"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-8 h-8 rounded-full bg-slate-800 text-white text-xs font-semibold flex items-center justify-center shrink-0",
									children: (user?.displayName || "U").slice(0, 1).toUpperCase()
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-white truncate",
										children: profile?.displayName || user?.displayName || "Account"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] text-slate-400 truncate",
										children: user?.email
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: logout,
									title: "Sign Out",
									"aria-label": "Sign Out",
									className: "p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-4 h-4" })
								})
							]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: `flex-1 ${contentOffsetClass} flex flex-col min-w-0`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "no-print sticky top-0 z-30 h-12 sm:h-14 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-3 sm:px-4 lg:px-8 flex items-center justify-between gap-2 sm:gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 sm:gap-3 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setMobileMenuOpen(true),
							"aria-label": "Open navigation menu",
							className: `${menuButtonVisibilityClass} min-h-[40px] min-w-[40px] -ml-1.5 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "w-5 h-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-sm sm:text-lg font-semibold text-slate-900 truncate",
								children: activeNav.label
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 sm:gap-3 shrink-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden md:inline text-xs font-mono-num text-slate-500 whitespace-nowrap",
								children: formatDisplayDate(today, settings?.dateFormat || "DD MMM YYYY")
							}),
							!isOnline && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "Offline"
								})]
							}),
							isOnline && hasPendingSync && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-medium text-blue-600 whitespace-nowrap",
								children: "Syncing..."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "header" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setAlertsOpen((v) => !v),
									"aria-label": "Stock alerts",
									className: "relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4" }), alertProducts.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-mono-num font-semibold flex items-center justify-center",
										children: alertProducts.length > 99 ? "99+" : alertProducts.length
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: alertsOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "fixed inset-0 z-40",
									onClick: () => setAlertsOpen(false)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
									initial: {
										opacity: 0,
										y: 6,
										scale: .97
									},
									animate: {
										opacity: 1,
										y: 0,
										scale: 1
									},
									exit: {
										opacity: 0,
										y: 6,
										scale: .97
									},
									transition: {
										duration: motionDuration,
										ease: [
											.22,
											1,
											.36,
											1
										]
									},
									className: "absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden origin-top-right",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "px-4 py-3 border-b border-slate-100 flex items-center justify-between",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm font-semibold text-slate-900",
											children: [
												"Stock Alerts (",
												alertProducts.length,
												")"
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											onClick: () => handleSelectRoute("stock-overview"),
											className: "text-xs font-medium text-blue-600 hover:text-blue-700",
											children: "View Register"
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "max-h-72 overflow-y-auto divide-y divide-slate-100",
										children: alertProducts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "p-4 text-xs text-slate-500 text-center",
											children: "All products are above minimum stock levels."
										}) : alertProducts.slice(0, 12).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => handleSelectRoute("stock-in"),
											className: "w-full px-4 py-3 text-left hover:bg-slate-50 flex items-center justify-between gap-3",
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
								})] }) })]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: mobileMenuOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "no-print fixed inset-0 z-50 flex",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						initial: { opacity: 0 },
						animate: { opacity: 1 },
						exit: { opacity: 0 },
						transition: { duration: motionDuration },
						className: "fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]",
						onClick: () => setMobileMenuOpen(false)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
						initial: { x: "-100%" },
						animate: { x: 0 },
						exit: { x: "-100%" },
						transition: {
							duration: smoothAnimations ? .24 : 0,
							ease: [
								.22,
								1,
								.36,
								1
							]
						},
						className: "relative w-72 max-w-[85vw] bg-slate-900 text-slate-200 flex flex-col h-full shadow-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-5 py-4 border-b border-slate-800 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2.5 min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: "/icon.svg",
										alt: "Stock Master Pro",
										className: "w-8 h-8 rounded-lg shrink-0 border border-slate-700"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-sm font-bold text-white truncate",
											children: "Stock Master Pro"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "text-[11px] text-slate-400 truncate max-w-[150px]",
											children: businessName
										})]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setMobileMenuOpen(false),
									"aria-label": "Close navigation menu",
									className: "min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								className: "flex-1 overflow-y-auto px-3 py-3 space-y-1",
								children: NAV_ITEMS.map((item) => {
									const Icon = item.icon;
									const active = activeRoute === item.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => handleSelectRoute(item.id),
										className: `w-full min-h-[44px] flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "truncate",
											children: item.label
										})]
									}, item.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4 border-t border-slate-800 space-y-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AndroidAPKDownloadButton, { variant: "sidebar" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "sidebar" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs font-semibold text-white truncate",
												children: profile?.displayName || user?.displayName
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-slate-400 truncate",
												children: user?.email
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: logout,
											className: "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 text-xs font-medium text-white hover:bg-slate-700",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-3.5 h-3.5" }), "Sign Out"]
										})]
									})
								]
							})
						]
					})]
				}) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: `flex-1 w-full mx-auto ${layoutMode === "mobile" ? "p-3 max-w-lg" : "p-3 sm:p-6 lg:p-8 max-w-[1440px]"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, {
						mode: "wait",
						initial: false,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
							initial: smoothAnimations ? {
								opacity: 0,
								y: 6
							} : false,
							animate: {
								opacity: 1,
								y: 0
							},
							exit: smoothAnimations ? {
								opacity: 0,
								y: -4
							} : void 0,
							transition: {
								duration: motionDuration,
								ease: [
									.22,
									1,
									.36,
									1
								]
							},
							children
						}, activeRoute)
					})
				})
			]
		})]
	});
};
// src/components/ErrorBoundary.tsx
var ErrorBoundary = class extends import_react.Component {
	constructor(props) {
		super(props);
		this.state = {
			hasError: false,
			errorMessage: ""
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			errorMessage: error.message || "An unexpected application error occurred."
		};
	}
	componentDidCatch(error, info) {
		console.error("Application ErrorBoundary caught:", error, info);
	}
	render() {
		if (this.state.hasError) {
			let friendly = this.state.errorMessage;
			try {
				const parsed = JSON.parse(this.state.errorMessage);
				if (parsed && parsed.error) friendly = `Database access error (${parsed.operationType} on ${parsed.path || "record"}): ${parsed.error}`;
			} catch {}
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-h-screen bg-slate-50 flex items-center justify-center p-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-12 h-12 rounded-lg bg-red-50 text-red-600 flex items-center justify-center mb-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-xl font-semibold text-slate-900",
							children: "Something went wrong"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-600 break-words",
							children: friendly
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => window.location.reload(),
							className: "mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-colors",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "w-4 h-4" }), "Reload Application"]
						})
					]
				})
			});
		}
		return this.props.children;
	}
};
// src/components/InstallPromptBanner.tsx
var InstallPromptBanner = () => {
	const { isInstallable, isInstalled, isIOS, isInIframe, isDismissed, dismissPrompt, install } = usePWAInstall();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: !isInstalled && !isDismissed && !isInIframe && (isInstallable || isIOS) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
		initial: {
			opacity: 0,
			y: 24
		},
		animate: {
			opacity: 1,
			y: 0
		},
		exit: {
			opacity: 0,
			y: 24
		},
		transition: { duration: .22 },
		className: "no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-sm z-40 rounded-2xl bg-slate-900 text-white border border-slate-700 shadow-2xl p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/icon.svg",
				alt: "Stock Master Pro",
				className: "w-11 h-11 rounded-xl shrink-0 border border-slate-700"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
						className: "text-sm font-bold text-white leading-tight",
						children: "Install Stock Master Pro"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-slate-300 mt-0.5",
						children: isInstallable ? "Install as a standalone app on your home screen or desktop." : "Add to your iPhone or iPad Home Screen for fullscreen app mode."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: dismissPrompt,
						"aria-label": "Dismiss install banner",
						className: "p-1 rounded-lg text-slate-400 hover:text-white",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
					})]
				}), isInstallable ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => void install(),
					className: "mt-3 w-full py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Install App" })]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-2.5 rounded-lg bg-slate-800/80 border border-slate-700 px-3 py-2 text-[11px] text-slate-200 flex items-center gap-1.5 flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Tap" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share, { className: "w-3.5 h-3.5 text-blue-400 inline" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-white",
							children: "Share"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "→" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SquarePlus, { className: "w-3.5 h-3.5 text-blue-400 inline" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
							className: "text-white",
							children: "Add to Home Screen"
						})
					]
				})]
			})]
		})
	}) });
};
// src/components/LoginScreen.tsx
var LoginScreen = () => {
	const { signInWithGoogle, signingIn, authError } = useAuth();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-slate-50 flex flex-col",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "w-full border-b border-slate-200 bg-white px-3 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2 sm:gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2.5 whitespace-nowrap shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "/icon.svg",
					alt: "Stock Master Pro",
					className: "w-7 h-7 sm:w-8 sm:h-8 rounded-lg shrink-0"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-base sm:text-lg font-bold tracking-tight text-slate-900",
					children: "Stock Master Pro"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AndroidAPKDownloadButton, { variant: "header" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PWAInstallButton, { variant: "header" })]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-7 space-y-4 sm:space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-xs font-medium text-blue-600 flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Inventory & Daily Stock Ledger" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "·"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Cloud-Synchronized PWA" })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]",
						style: { textWrap: "balance" },
						children: "Automated daily opening, stock movement, and closing control."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base text-slate-600 max-w-xl leading-relaxed",
						children: "Manage products across units without mixing PCS, KG, BOX, or PACK. Scan barcodes with your phone camera, import catalogs from Excel, and carry every closing balance cleanly into the next day's register."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-slate-200 rounded-xl p-4 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-slate-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Rolling Daily Balances" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 leading-relaxed",
									children: "Previous closing automatically becomes next day's opening across all products, even after missed days."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-slate-200 rounded-xl p-4 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-slate-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScanBarcode, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Camera Barcode Scanner" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 leading-relaxed",
									children: "Rear-camera EAN-13, UPC, and Code 128 lookup wired straight into Stock In and Stock Out carts."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-slate-200 rounded-xl p-4 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-slate-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileSpreadsheet, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Excel Import & Reports" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 leading-relaxed",
									children: "Conflict-safe XLSX/CSV import with duplicate resolution plus formatted multi-sheet Excel & A4 PDF exports."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "bg-white border border-slate-200 rounded-xl p-4 space-y-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2 text-sm font-semibold text-slate-900",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Atomic Multi-Device Sync" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600 leading-relaxed",
									children: "Real-time Firestore transactions with offline persistence and strict per-account data isolation."
								})]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lg:col-span-5",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "bg-white border border-slate-200 rounded-2xl p-5 sm:p-8 shadow-sm space-y-5 sm:space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "w-5 h-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold text-slate-900 pt-2",
									children: "Sign in to your workspace"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-slate-600",
									children: "Access the same live stock register across your phone, tablet, and desktop computer using your Google Account."
								})
							]
						}),
						authError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700",
							children: authError
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: signInWithGoogle,
							disabled: signingIn,
							className: "w-full min-h-[48px] flex items-center justify-center gap-3 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 active:scale-[0.99] disabled:opacity-50 transition-all",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
									className: "w-5 h-5",
									viewBox: "0 0 24 24",
									"aria-hidden": "true",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											fill: "#EA4335",
											d: "M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.19 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.6l3.66 2.84C5.82 6.84 8.66 5 12 5z"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											fill: "#4285F4",
											d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.76 2.91c2.2-2.03 3.66-5.02 3.66-8.73z"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											fill: "#FBBC05",
											d: "M4.95 14.44c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.42H1.29C.47 9.05 0 10.97 0 12.35c0 1.38.47 3.3 1.29 4.93l3.66-2.84z"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
											fill: "#34A853",
											d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.76-2.91c-1.08.72-2.45 1.16-4.17 1.16-3.34 0-6.18-1.84-7.05-4.44H1.29v2.84C3.26 21.31 7.31 24 12 24z"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: signingIn ? "Signing in..." : "Continue with Google" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Private database scope isolated to your verified Google UID" })]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "w-3.5 h-3.5 text-emerald-600 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Works offline with automatic sync when reconnected" })]
							})]
						})
					]
				})
			})]
		})]
	});
};
// src/components/SplashScreen.tsx
var SplashScreen = ({ visible }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AnimatePresence, { children: visible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
		initial: { opacity: 1 },
		exit: {
			opacity: 0,
			scale: 1.02
		},
		transition: {
			duration: .25,
			ease: [
				.22,
				1,
				.36,
				1
			]
		},
		className: "fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center px-6 overflow-hidden select-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
			initial: {
				opacity: 0,
				scale: .7
			},
			animate: {
				opacity: .35,
				scale: 1.15
			},
			transition: {
				duration: 1.1,
				ease: "easeOut"
			},
			className: "absolute w-80 h-80 rounded-full bg-blue-600 blur-[110px] pointer-events-none"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative z-10 flex flex-col items-center text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: {
						opacity: 0,
						scale: .72,
						y: 12
					},
					animate: {
						opacity: 1,
						scale: 1,
						y: 0
					},
					transition: {
						duration: .55,
						ease: [
							.22,
							1,
							.36,
							1
						]
					},
					className: "relative w-24 h-24 rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl shadow-blue-950/60 flex items-center justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
						xmlns: "http://www.w3.org/2000/svg",
						viewBox: "0 0 512 512",
						fill: "none",
						className: "w-16 h-16",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.path, {
								d: "M256 108L382 180V332L256 404L130 332V180L256 108Z",
								fill: "#0F172A",
								stroke: "#3B82F6",
								strokeWidth: "22",
								strokeLinejoin: "round",
								initial: {
									pathLength: 0,
									opacity: .4
								},
								animate: {
									pathLength: 1,
									opacity: 1
								},
								transition: {
									duration: .75,
									ease: "easeInOut"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.path, {
								d: "M130 180L256 252L382 180",
								stroke: "#60A5FA",
								strokeWidth: "20",
								strokeLinecap: "round",
								strokeLinejoin: "round",
								initial: { pathLength: 0 },
								animate: { pathLength: 1 },
								transition: {
									duration: .5,
									delay: .2,
									ease: "easeOut"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.path, {
								d: "M256 252V404",
								stroke: "#60A5FA",
								strokeWidth: "20",
								strokeLinecap: "round",
								initial: { pathLength: 0 },
								animate: { pathLength: 1 },
								transition: {
									duration: .45,
									delay: .35,
									ease: "easeOut"
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.circle, {
								cx: "256",
								cy: "252",
								r: "22",
								fill: "#FFFFFF",
								initial: { scale: 0 },
								animate: { scale: 1 },
								transition: {
									duration: .3,
									delay: .45,
									type: "spring",
									stiffness: 260
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
								cx: "256",
								cy: "252",
								r: "9",
								fill: "#2563EB"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.span, {
						initial: { scale: 0 },
						animate: { scale: 1 },
						transition: {
							delay: .5,
							type: "spring",
							stiffness: 300
						},
						className: "absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-emerald-500 border-4 border-slate-950 flex items-center justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "w-full h-full rounded-full bg-emerald-400 animate-ping opacity-60" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(motion.div, {
					initial: {
						opacity: 0,
						y: 14
					},
					animate: {
						opacity: 1,
						y: 0
					},
					transition: {
						duration: .45,
						delay: .25,
						ease: "easeOut"
					},
					className: "mt-6 flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl sm:text-3xl font-bold tracking-tight text-white",
						children: "STOCK MASTER"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "px-2 py-0.5 rounded-md bg-blue-600 text-[11px] font-bold tracking-wider text-white uppercase",
						children: "PRO"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.p, {
					initial: {
						opacity: 0,
						y: 8
					},
					animate: {
						opacity: 1,
						y: 0
					},
					transition: {
						duration: .4,
						delay: .4
					},
					className: "mt-2 text-xs sm:text-sm text-slate-400 tracking-wide",
					children: "Inventory & Daily Stock Ledger"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-8 w-44 h-1 rounded-full bg-slate-800 overflow-hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(motion.div, {
						initial: { x: "-100%" },
						animate: { x: "0%" },
						transition: {
							duration: .55,
							ease: [
								.22,
								1,
								.36,
								1
							]
						},
						className: "w-full h-full rounded-full bg-gradient-to-r from-blue-500 via-sky-400 to-emerald-400"
					})
				})
			]
		})]
	}, "app-splash") });
};
// src/App.tsx
/**
* @license
* SPDX-License-Identifier: Apache-2.0
*/
var loadDashboard = () => __vitePreload(() => import("./DashboardPage--ZEdW0VS.js").then((m) => ({ default: m.DashboardPage })), __vite__mapDeps([0,1,2,3,4,5,6]));
var loadProducts = () => __vitePreload(() => import("./ProductsPage-C4O8_23-.js").then((m) => ({ default: m.ProductsPage })), __vite__mapDeps([7,1,2,3,8,9,5,6]));
var loadOpeningStock = () => __vitePreload(() => import("./OpeningStockPage-D3m4B3h6.js").then((m) => ({ default: m.OpeningStockPage })), __vite__mapDeps([10,1,2,3,8,9,4,5,6]));
var loadStockOverview = () => __vitePreload(() => import("./StockOverviewPage-BfeqEHwV.js").then((m) => ({ default: m.StockOverviewPage })), __vite__mapDeps([11,1,2,3,8,9,4,5,6]));
var loadStockMovement = () => __vitePreload(() => import("./StockMovementPage-BfBLujLD.js").then((m) => ({ default: m.StockMovementPage })), __vite__mapDeps([12,1,2,3,8,9]));
var loadDailyClosing = () => __vitePreload(() => import("./DailyClosingPage-2gn9A7mR.js").then((m) => ({ default: m.DailyClosingPage })), __vite__mapDeps([13,1,2,3,4,5,6]));
var loadStockHistory = () => __vitePreload(() => import("./StockHistoryPage-vq6r7W2d.js").then((m) => ({ default: m.StockHistoryPage })), __vite__mapDeps([14,1,2,3,4,5,6]));
var loadReports = () => __vitePreload(() => import("./ReportsPage-6zfBk70y.js").then((m) => ({ default: m.ReportsPage })), __vite__mapDeps([15,1,2,3,4,5,6]));
var loadSettings = () => __vitePreload(() => import("./SettingsPage-BBNU13fx.js").then((m) => ({ default: m.SettingsPage })), __vite__mapDeps([16,1,2,3,5,6]));
var DashboardPage = (0, import_react.lazy)(loadDashboard);
var ProductsPage = (0, import_react.lazy)(loadProducts);
var OpeningStockPage = (0, import_react.lazy)(loadOpeningStock);
var StockOverviewPage = (0, import_react.lazy)(loadStockOverview);
var StockMovementPage = (0, import_react.lazy)(loadStockMovement);
var DailyClosingPage = (0, import_react.lazy)(loadDailyClosing);
var StockHistoryPage = (0, import_react.lazy)(loadStockHistory);
var ReportsPage = (0, import_react.lazy)(loadReports);
var SettingsPage = (0, import_react.lazy)(loadSettings);
function prefetchAllAppModules() {
	return Promise.all([
		loadDashboard(),
		loadProducts(),
		loadOpeningStock(),
		loadStockOverview(),
		loadStockMovement(),
		loadDailyClosing(),
		loadStockHistory(),
		loadReports(),
		loadSettings()
	]).then(() => void 0);
}
var PageSkeleton = () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "space-y-4 animate-pulse",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-24 rounded-xl bg-white border border-slate-200" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 rounded-xl bg-white border border-slate-200" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 rounded-xl bg-white border border-slate-200" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-28 rounded-xl bg-white border border-slate-200" })
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 rounded-xl bg-white border border-slate-200" })
	]
});
var AuthenticatedApp = () => {
	const { user, authReady } = useAuth();
	const [routeHistory, setRouteHistory] = (0, import_react.useState)(["dashboard"]);
	const [splashMinDone, setSplashMinDone] = (0, import_react.useState)(false);
	const [exitToast, setExitToast] = (0, import_react.useState)(false);
	const lastBackPressRef = (0, import_react.useRef)(0);
	const activeRoute = routeHistory[routeHistory.length - 1] || "dashboard";
	const navigateTo = (0, import_react.useCallback)((nextRoute) => {
		setRouteHistory((prev) => {
			if (prev[prev.length - 1] === nextRoute) return prev;
			return [...prev.slice(-14), nextRoute];
		});
	}, []);
	(0, import_react.useEffect)(() => {
		let cleanupShell = () => {};
		initNativeCapacitorShell().then((fn) => {
			cleanupShell = fn;
		});
		const timer = window.setTimeout(() => setSplashMinDone(true), 650);
		return () => {
			window.clearTimeout(timer);
			cleanupShell();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const idleTimer = window.setTimeout(() => {
			prefetchAllAppModules();
		}, 1500);
		return () => window.clearTimeout(idleTimer);
	}, [user]);
	const showSplash = !splashMinDone || !authReady;
	(0, import_react.useEffect)(() => {
		if (!showSplash) hideNativeSplashScreen();
	}, [showSplash]);
	(0, import_react.useEffect)(() => {
		let cleanupBack = () => {};
		registerAndroidBackHandler(() => {
			if (routeHistory.length > 1) {
				setRouteHistory((prev) => prev.slice(0, -1));
				return true;
			}
			if (activeRoute !== "dashboard") {
				setRouteHistory(["dashboard"]);
				return true;
			}
			const now = Date.now();
			if (now - lastBackPressRef.current < 2e3) return false;
			lastBackPressRef.current = now;
			setExitToast(true);
			window.setTimeout(() => setExitToast(false), 1800);
			return true;
		}).then((fn) => {
			cleanupBack = fn;
		});
		return () => cleanupBack();
	}, [routeHistory.length, activeRoute]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplashScreen, { visible: showSplash }),
		!showSplash && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InstallPromptBanner, {}),
		exitToast && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed bottom-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-slate-900 text-white text-xs font-medium shadow-lg",
			children: "Press back again to exit"
		}),
		authReady && (!user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoginScreen, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InventoryProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, {
			activeRoute,
			onNavigate: navigateTo,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageSkeleton, {}),
				children: [
					activeRoute === "dashboard" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardPage, { onNavigate: navigateTo }),
					activeRoute === "products" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProductsPage, {}),
					activeRoute === "opening-stock" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OpeningStockPage, { onNavigate: navigateTo }),
					activeRoute === "stock-overview" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockOverviewPage, { onNavigate: navigateTo }),
					activeRoute === "stock-in" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockMovementPage, {
						mode: "IN",
						onNavigate: navigateTo
					}),
					activeRoute === "stock-out" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockMovementPage, {
						mode: "OUT",
						onNavigate: navigateTo
					}),
					activeRoute === "daily-closing" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DailyClosingPage, {}),
					activeRoute === "stock-history" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StockHistoryPage, {}),
					activeRoute === "reports" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReportsPage, {}),
					activeRoute === "settings" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsPage, {})
				]
			})
		}) }))
	] });
};
function App() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DevicePreferencesProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthenticatedApp, {}) }) }) });
}
// src/main.tsx
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {}));
export { findDuplicateProduct as C, sanitizeString as D, normalizeText as E, DEFAULT_UNITS as O, computeProductSnapshotForDate as S, groupTotalsByUnit as T, getYearRange as _, usePWAInstall as a, useAuth as b, __vitePreload as c, addDays as d, enumerateDates as f, getTodayDateStr as g, getStartOfWeekStr as h, useOnlineStatus as i, FIELD_LIMITS as k, useInventory as l, getMonthRange as m, PWAInstallButton as n, WebPlugin as o, formatDisplayDate as p, AndroidAPKDownloadButton as r, registerPlugin as s, prefetchAllAppModules as t, MONTH_NAMES as u, getYesterdayDateStr as v, getActiveTransactions as w, computePeriodProductSummaries as x, useDevicePreferences as y };
