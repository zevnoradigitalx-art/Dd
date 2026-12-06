import "./rolldown-runtime-BOZwL7Z0.js";
import { l as require_react } from "./charts-BHdKCnWS.js";
import { r as require_jsx_runtime } from "./react-vendor-CHSd4CYz.js";
require_react();
var import_jsx_runtime = require_jsx_runtime();
var PrintHeader = ({ businessName, reportTitle, dateRangeLabel, subtitle }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "print-only mb-5 border-b-2 border-slate-900 pb-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold text-slate-600",
					children: businessName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-bold text-slate-900 mt-0.5",
					children: reportTitle
				}),
				subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-slate-600 mt-0.5",
					children: subtitle
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "text-right text-xs text-slate-600 font-mono-num",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-slate-900",
						children: dateRangeLabel
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: ["Printed: ", (/* @__PURE__ */ new Date()).toLocaleString()] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Stock Master Pro" })
				]
			})]
		})
	});
};
export { PrintHeader as t };
