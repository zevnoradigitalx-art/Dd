import { o as __toESM } from "./rolldown-runtime-BOZwL7Z0.js";
import { n as utils, r as require_exceljs_min, t as readSync } from "./excel-VbVfrnd-.js";
import { C as findDuplicateProduct, D as sanitizeString, E as normalizeText, T as groupTotalsByUnit, k as FIELD_LIMITS } from "./index-Bn-_e0Q5.js";
// src/utils/excel.ts
var import_exceljs_min = /* @__PURE__ */ __toESM(require_exceljs_min(), 1);
function findColumnValue(row, candidates) {
	const keys = Object.keys(row);
	for (const candidate of candidates) {
		const normCand = normalizeText(candidate);
		const matchedKey = keys.find((k) => normalizeText(k) === normCand);
		if (matchedKey !== void 0 && row[matchedKey] !== void 0 && row[matchedKey] !== null) return String(row[matchedKey]).trim();
	}
	return "";
}
function validateImportRow(row, existingProducts, otherPendingRows) {
	const errors = [];
	if (!row.name.trim()) errors.push("Product Name is required");
	if (row.name.trim().length > FIELD_LIMITS.NAME_MAX) errors.push(`Product Name exceeds ${FIELD_LIMITS.NAME_MAX} chars`);
	if (!row.category.trim()) errors.push("Category is required");
	if (row.category.trim().length > FIELD_LIMITS.CATEGORY_MAX) errors.push(`Category exceeds ${FIELD_LIMITS.CATEGORY_MAX} chars`);
	if (!row.unit.trim()) errors.push("Unit is required");
	if (row.unit.trim().length > FIELD_LIMITS.UNIT_MAX) errors.push(`Unit exceeds ${FIELD_LIMITS.UNIT_MAX} chars`);
	if (!row.company.trim()) errors.push("Company Name is required");
	if (row.company.trim().length > FIELD_LIMITS.COMPANY_MAX) errors.push(`Company exceeds ${FIELD_LIMITS.COMPANY_MAX} chars`);
	if (row.barcode.trim().length > FIELD_LIMITS.BARCODE_MAX) errors.push(`Barcode exceeds ${FIELD_LIMITS.BARCODE_MAX} chars`);
	if (errors.length > 0) return {
		status: "INVALID",
		errors,
		duplicateMatch: null
	};
	const dup = findDuplicateProduct({
		name: row.name,
		category: row.category,
		company: row.company,
		unit: row.unit,
		barcode: row.barcode
	}, existingProducts);
	if (dup) return {
		status: "DUPLICATE",
		errors: [],
		duplicateMatch: dup
	};
	const normName = normalizeText(row.name);
	const normComp = normalizeText(row.company);
	const normUnit = normalizeText(row.unit);
	const cleanBarcode = row.barcode.trim();
	for (const prev of otherPendingRows) {
		if (prev.rowIndex === row.rowIndex || prev.status === "SKIPPED") continue;
		if (cleanBarcode && prev.barcode.trim() === cleanBarcode) return {
			status: "INVALID",
			errors: [`Duplicate barcode within import file (matches row ${prev.rowIndex})`],
			duplicateMatch: null
		};
		if (normalizeText(prev.name) === normName && normalizeText(prev.company) === normComp && normalizeText(prev.unit) === normUnit) return {
			status: "INVALID",
			errors: [`Duplicate product within import file (matches row ${prev.rowIndex})`],
			duplicateMatch: null
		};
	}
	return {
		status: "VALID",
		errors: [],
		duplicateMatch: null
	};
}
async function parseProductExcelFile(file, existingProducts, defaultMinStock = 5) {
	const buffer = await file.arrayBuffer();
	const workbook = readSync(buffer, { type: "array" });
	const firstSheetName = workbook.SheetNames[0];
	if (!firstSheetName) throw new Error("The uploaded workbook does not contain any sheets.");
	const sheet = workbook.Sheets[firstSheetName];
	const rawRows = utils.sheet_to_json(sheet, { defval: "" });
	if (rawRows.length === 0) throw new Error("No product rows found in the first worksheet.");
	const parsed = [];
	rawRows.forEach((raw, idx) => {
		const name = sanitizeString(findColumnValue(raw, [
			"Product Name",
			"Product",
			"Item Name",
			"Name"
		]), FIELD_LIMITS.NAME_MAX);
		const category = sanitizeString(findColumnValue(raw, [
			"Category",
			"Group",
			"Product Category"
		]), FIELD_LIMITS.CATEGORY_MAX);
		const unit = sanitizeString(findColumnValue(raw, [
			"Unit",
			"UOM",
			"Measurement Unit"
		]).toUpperCase(), FIELD_LIMITS.UNIT_MAX);
		const company = sanitizeString(findColumnValue(raw, [
			"Company Name",
			"Company",
			"Brand",
			"Manufacturer",
			"Supplier"
		]), FIELD_LIMITS.COMPANY_MAX);
		const barcode = sanitizeString(findColumnValue(raw, [
			"Barcode",
			"Barcode Number",
			"EAN",
			"UPC",
			"SKU"
		]), FIELD_LIMITS.BARCODE_MAX);
		const minStockRaw = findColumnValue(raw, [
			"Minimum Stock",
			"Min Stock",
			"Reorder Level"
		]);
		const minStockNum = Number(minStockRaw);
		const minStock = Number.isFinite(minStockNum) && minStockNum >= 0 ? minStockNum : defaultMinStock;
		const openingRaw = findColumnValue(raw, [
			"Opening Stock",
			"Opening",
			"Initial Stock",
			"Stock"
		]);
		const openingNum = Number(openingRaw);
		const openingStock = Number.isFinite(openingNum) && openingNum >= 0 ? openingNum : 0;
		const baseRow = {
			rowIndex: idx + 2,
			name,
			category,
			unit,
			company,
			barcode,
			minStock,
			openingStock,
			resolution: "PENDING"
		};
		const validation = validateImportRow(baseRow, existingProducts, parsed);
		parsed.push({
			...baseRow,
			...validation
		});
	});
	return parsed;
}
async function downloadWorkbook(workbook, filename) {
	const buffer = await workbook.xlsx.writeBuffer();
	const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}
function styleHeaderBanner(sheet, businessName, title, subtitle, colCount) {
	sheet.mergeCells(1, 1, 1, colCount);
	const titleCell = sheet.getCell(1, 1);
	titleCell.value = `${businessName} — ${title}`;
	titleCell.font = {
		name: "Calibri",
		size: 14,
		bold: true,
		color: { argb: "FF0F172A" }
	};
	titleCell.alignment = {
		vertical: "middle",
		horizontal: "left"
	};
	sheet.getRow(1).height = 24;
	sheet.mergeCells(2, 1, 2, colCount);
	const subCell = sheet.getCell(2, 1);
	subCell.value = `${subtitle} | Generated: ${(/* @__PURE__ */ new Date()).toLocaleString()}`;
	subCell.font = {
		name: "Calibri",
		size: 10,
		color: { argb: "FF475569" }
	};
	subCell.alignment = {
		vertical: "middle",
		horizontal: "left"
	};
	sheet.getRow(2).height = 18;
}
function styleTableHeaderRow(row) {
	row.height = 22;
	row.eachCell((cell) => {
		cell.font = {
			name: "Calibri",
			size: 10,
			bold: true,
			color: { argb: "FFFFFFFF" }
		};
		cell.fill = {
			type: "pattern",
			pattern: "solid",
			fgColor: { argb: "FF0F172A" }
		};
		cell.alignment = {
			vertical: "middle",
			horizontal: "left"
		};
		cell.border = {
			top: {
				style: "thin",
				color: { argb: "FF334155" }
			},
			bottom: {
				style: "thin",
				color: { argb: "FF334155" }
			},
			left: {
				style: "thin",
				color: { argb: "FF334155" }
			},
			right: {
				style: "thin",
				color: { argb: "FF334155" }
			}
		};
	});
}
function styleDataRow(row, isAlt, numericCols) {
	row.height = 20;
	row.eachCell((cell, colNumber) => {
		cell.font = {
			name: "Calibri",
			size: 10,
			color: { argb: "FF1E293B" }
		};
		if (isAlt) cell.fill = {
			type: "pattern",
			pattern: "solid",
			fgColor: { argb: "FFF8FAFC" }
		};
		if (numericCols.includes(colNumber)) {
			cell.numFmt = "#,##0.##";
			cell.alignment = {
				vertical: "middle",
				horizontal: "right"
			};
		} else cell.alignment = {
			vertical: "middle",
			horizontal: "left"
		};
		cell.border = {
			bottom: {
				style: "thin",
				color: { argb: "FFE2E8F0" }
			},
			left: {
				style: "thin",
				color: { argb: "FFE2E8F0" }
			},
			right: {
				style: "thin",
				color: { argb: "FFE2E8F0" }
			}
		};
	});
}
async function exportStockReportExcel(options) {
	const wb = new import_exceljs_min.default.Workbook();
	wb.creator = "Stock Master Pro";
	wb.created = /* @__PURE__ */ new Date();
	const sheet = wb.addWorksheet("Stock Register");
	const headers = [
		"Barcode",
		"Product Name",
		"Category",
		"Company",
		"Unit",
		"Opening",
		"Stock In",
		"Stock Out",
		"Closing",
		"Difference",
		"Status"
	];
	styleHeaderBanner(sheet, options.businessName, options.reportTitle, options.dateLabel, headers.length);
	sheet.addRow([]);
	styleTableHeaderRow(sheet.addRow(headers));
	options.rows.forEach((item, idx) => {
		styleDataRow(sheet.addRow([
			item.product.barcode || "—",
			item.product.name,
			item.product.category,
			item.product.company,
			item.product.unit,
			item.openingStock,
			item.stockIn,
			item.stockOut,
			item.closingStock,
			item.difference ?? item.adjustmentNet ?? 0,
			item.status || (item.closingStock <= 0 ? "Out of Stock" : item.closingStock <= item.product.minStock ? "Low Stock" : "Available")
		]), idx % 2 === 1, [
			6,
			7,
			8,
			9,
			10
		]);
	});
	const unitTotals = groupTotalsByUnit(options.rows);
	sheet.addRow([]);
	const totalHeading = sheet.addRow(["Grand Totals Grouped by Unit (Units Never Mixed)"]);
	totalHeading.font = {
		name: "Calibri",
		size: 11,
		bold: true,
		color: { argb: "FF0F172A" }
	};
	styleTableHeaderRow(sheet.addRow([
		"Unit",
		"Products",
		"",
		"",
		"",
		"Opening Total",
		"Stock In Total",
		"Stock Out Total",
		"Closing Total",
		"",
		""
	]));
	unitTotals.forEach((u, idx) => {
		styleDataRow(sheet.addRow([
			u.unit,
			u.productCount,
			"",
			"",
			u.unit,
			u.openingStock,
			u.stockIn,
			u.stockOut,
			u.closingStock,
			"",
			""
		]), idx % 2 === 1, [
			2,
			6,
			7,
			8,
			9
		]);
	});
	sheet.columns = [
		{ width: 16 },
		{ width: 30 },
		{ width: 18 },
		{ width: 20 },
		{ width: 10 },
		{ width: 12 },
		{ width: 12 },
		{ width: 12 },
		{ width: 12 },
		{ width: 12 },
		{ width: 15 }
	];
	const unitSheet = wb.addWorksheet("Unit Totals");
	styleHeaderBanner(unitSheet, options.businessName, "Unit-Wise Totals Summary", options.dateLabel, 6);
	unitSheet.addRow([]);
	styleTableHeaderRow(unitSheet.addRow([
		"Unit",
		"Product Count",
		"Opening Stock",
		"Total Stock In",
		"Total Stock Out",
		"Closing Stock"
	]));
	unitTotals.forEach((u, idx) => {
		styleDataRow(unitSheet.addRow([
			u.unit,
			u.productCount,
			u.openingStock,
			u.stockIn,
			u.stockOut,
			u.closingStock
		]), idx % 2 === 1, [
			2,
			3,
			4,
			5,
			6
		]);
	});
	unitSheet.columns = [
		{ width: 14 },
		{ width: 16 },
		{ width: 16 },
		{ width: 16 },
		{ width: 16 },
		{ width: 16 }
	];
	if (options.transactions && options.transactions.length > 0 && options.productsMap) {
		const txSheet = wb.addWorksheet("Transactions");
		styleHeaderBanner(txSheet, options.businessName, "Stock Movements", options.dateLabel, 10);
		txSheet.addRow([]);
		styleTableHeaderRow(txSheet.addRow([
			"Date",
			"Time",
			"Type",
			"Product Name",
			"Company",
			"Quantity",
			"Unit",
			"Prev Balance",
			"New Balance",
			"Note"
		]));
		options.transactions.forEach((tx, idx) => {
			const prod = options.productsMap?.get(tx.productId);
			styleDataRow(txSheet.addRow([
				tx.date,
				tx.time,
				tx.type,
				prod?.name || tx.productId,
				prod?.company || "—",
				tx.quantity,
				tx.unit,
				tx.previousBalance,
				tx.newBalance,
				tx.note || tx.reference || "—"
			]), idx % 2 === 1, [
				6,
				8,
				9
			]);
		});
		txSheet.columns = [
			{ width: 13 },
			{ width: 10 },
			{ width: 12 },
			{ width: 28 },
			{ width: 20 },
			{ width: 12 },
			{ width: 10 },
			{ width: 13 },
			{ width: 13 },
			{ width: 28 }
		];
	}
	if (options.physicalCounts && options.physicalCounts.length > 0 && options.productsMap) {
		const pcSheet = wb.addWorksheet("Physical Differences");
		styleHeaderBanner(pcSheet, options.businessName, "Physical Stock Verification", options.dateLabel, 9);
		pcSheet.addRow([]);
		styleTableHeaderRow(pcSheet.addRow([
			"Date",
			"Product Name",
			"Unit",
			"System Qty",
			"Physical Qty",
			"Difference",
			"Status",
			"Applied",
			"Reason"
		]));
		options.physicalCounts.forEach((pc, idx) => {
			const prod = options.productsMap?.get(pc.productId);
			styleDataRow(pcSheet.addRow([
				pc.date,
				prod?.name || pc.productId,
				pc.unit,
				pc.systemQuantity,
				pc.physicalQuantity,
				pc.difference,
				pc.status,
				pc.applied ? "Yes" : "No",
				pc.reason || "—"
			]), idx % 2 === 1, [
				4,
				5,
				6
			]);
		});
		pcSheet.columns = [
			{ width: 13 },
			{ width: 28 },
			{ width: 10 },
			{ width: 13 },
			{ width: 13 },
			{ width: 13 },
			{ width: 12 },
			{ width: 10 },
			{ width: 30 }
		];
	}
	await downloadWorkbook(wb, options.filename);
}
async function exportTransactionListExcel(options) {
	const wb = new import_exceljs_min.default.Workbook();
	const sheet = wb.addWorksheet("Stock Movements");
	const headers = [
		"Date",
		"Time",
		"Type",
		"Product Name",
		"Category",
		"Company",
		"Quantity",
		"Unit",
		"Prev Balance",
		"New Balance",
		"Reference",
		"Note"
	];
	styleHeaderBanner(sheet, options.businessName, options.reportTitle, options.dateLabel, headers.length);
	sheet.addRow([]);
	styleTableHeaderRow(sheet.addRow(headers));
	const unitSums = /* @__PURE__ */ new Map();
	options.transactions.forEach((tx, idx) => {
		const prod = options.productsMap.get(tx.productId);
		styleDataRow(sheet.addRow([
			tx.date,
			tx.time,
			tx.type,
			prod?.name || tx.productId,
			prod?.category || "—",
			prod?.company || "—",
			tx.quantity,
			tx.unit,
			tx.previousBalance,
			tx.newBalance,
			tx.reference || "—",
			tx.note || "—"
		]), idx % 2 === 1, [
			7,
			9,
			10
		]);
		if (!tx.isReversed) unitSums.set(tx.unit, (unitSums.get(tx.unit) || 0) + tx.quantity);
	});
	sheet.addRow([]);
	styleTableHeaderRow(sheet.addRow(["Unit", "Total Quantity"]));
	Array.from(unitSums.entries()).forEach(([unit, total], idx) => {
		styleDataRow(sheet.addRow([unit, total]), idx % 2 === 1, [2]);
	});
	sheet.columns = [
		{ width: 13 },
		{ width: 10 },
		{ width: 12 },
		{ width: 28 },
		{ width: 18 },
		{ width: 18 },
		{ width: 12 },
		{ width: 10 },
		{ width: 13 },
		{ width: 13 },
		{ width: 16 },
		{ width: 26 }
	];
	await downloadWorkbook(wb, options.filename);
}
async function downloadProductImportTemplate() {
	const wb = new import_exceljs_min.default.Workbook();
	const sheet = wb.addWorksheet("Products Import");
	styleTableHeaderRow(sheet.addRow([
		"Product Name",
		"Category",
		"Unit",
		"Company Name",
		"Barcode",
		"Minimum Stock",
		"Opening Stock"
	]));
	styleDataRow(sheet.addRow([
		"Sample Steel Bolt M8",
		"Hardware",
		"PCS",
		"Apex Fasteners",
		"8901234567890",
		25,
		100
	]), false, [6, 7]);
	sheet.columns = [
		{ width: 30 },
		{ width: 20 },
		{ width: 12 },
		{ width: 22 },
		{ width: 18 },
		{ width: 15 },
		{ width: 15 }
	];
	await downloadWorkbook(wb, "StockMasterPro_Import_Template.xlsx");
}
export { validateImportRow as a, parseProductExcelFile as i, exportStockReportExcel as n, exportTransactionListExcel as r, downloadProductImportTemplate as t };
