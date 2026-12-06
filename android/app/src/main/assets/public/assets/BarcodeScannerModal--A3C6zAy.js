import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { n as Html5QrcodeSupportedFormats, t as Html5Qrcode } from "./scanner-cT2CPmIa.js";
import { J as Camera, L as Keyboard, i as X, r as require_jsx_runtime } from "./react-vendor-CHSd4CYz.js";
// src/components/BarcodeScannerModal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var BarcodeScannerModal = ({ isOpen, onClose, onDetected, title = "Scan Product Barcode" }) => {
	const [manualCode, setManualCode] = (0, import_react.useState)("");
	const [cameraError, setCameraError] = (0, import_react.useState)(null);
	const [starting, setStarting] = (0, import_react.useState)(false);
	const scannerRef = (0, import_react.useRef)(null);
	const detectedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!isOpen) return;
		detectedRef.current = false;
		setCameraError(null);
		setManualCode("");
		const elementId = "stock-master-barcode-reader";
		let cancelled = false;
		const startScanner = async () => {
			setStarting(true);
			try {
				const scanner = new Html5Qrcode(elementId, {
					formatsToSupport: [
						Html5QrcodeSupportedFormats.EAN_13,
						Html5QrcodeSupportedFormats.EAN_8,
						Html5QrcodeSupportedFormats.UPC_A,
						Html5QrcodeSupportedFormats.UPC_E,
						Html5QrcodeSupportedFormats.CODE_128,
						Html5QrcodeSupportedFormats.CODE_39,
						Html5QrcodeSupportedFormats.ITF,
						Html5QrcodeSupportedFormats.QR_CODE
					],
					verbose: false
				});
				scannerRef.current = scanner;
				await scanner.start({ facingMode: "environment" }, {
					fps: 10,
					qrbox: {
						width: 260,
						height: 150
					},
					aspectRatio: 1.5
				}, (decodedText) => {
					if (detectedRef.current || cancelled) return;
					detectedRef.current = true;
					const clean = decodedText.trim();
					scanner.stop().catch(() => {}).finally(() => {
						onDetected(clean);
						onClose();
					});
				}, () => {});
			} catch (err) {
				if (!cancelled) {
					const msg = err instanceof Error ? err.message : "Camera access denied or unavailable on this device.";
					setCameraError(msg);
				}
			} finally {
				if (!cancelled) setStarting(false);
			}
		};
		const timer = setTimeout(startScanner, 120);
		return () => {
			cancelled = true;
			clearTimeout(timer);
			if (scannerRef.current) {
				const instance = scannerRef.current;
				scannerRef.current = null;
				if (instance.isScanning) instance.stop().catch(() => {});
			}
		};
	}, [
		isOpen,
		onClose,
		onDetected
	]);
	if (!isOpen) return null;
	const handleManualSubmit = (e) => {
		e.preventDefault();
		const clean = manualCode.trim();
		if (!clean) return;
		onDetected(clean);
		onClose();
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between px-5 py-4 border-b border-slate-200",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, { className: "w-5 h-5 text-blue-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-base font-semibold text-slate-900",
						children: title
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900",
					"aria-label": "Close scanner",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "p-5 space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative rounded-lg overflow-hidden bg-slate-950 min-h-[220px] flex items-center justify-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							id: "stock-master-barcode-reader",
							className: "w-full"
						}),
						starting && !cameraError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute inset-0 flex flex-col items-center justify-center text-white text-xs bg-slate-950/80",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Initializing camera..." }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-slate-400 mt-1",
								children: "Supports EAN-13, EAN-8, UPC, Code 128"
							})]
						}),
						cameraError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-5 text-center text-slate-200 text-sm space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium text-amber-400",
									children: "Camera unavailable"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-400",
									children: cameraError
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-300",
									children: "Allow camera permission or enter the barcode manually below."
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleManualSubmit,
					className: "space-y-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "block text-xs font-medium text-slate-600",
						children: "Manual Barcode Entry"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, { className: "w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "text",
								value: manualCode,
								onChange: (e) => setManualCode(e.target.value),
								placeholder: "Enter or paste barcode...",
								className: "w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: !manualCode.trim(),
							className: "px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap",
							children: "Lookup"
						})]
					})]
				})]
			})]
		})
	});
};
export { BarcodeScannerModal as t };
