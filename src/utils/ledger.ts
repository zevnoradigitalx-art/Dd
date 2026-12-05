import type {
  DailyStock,
  Product,
  ProductDailySnapshot,
  StockTransaction,
} from '../types/inventory';

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function sanitizeString(value: string, maxLength: number): string {
  return value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
}

export function makeSafeId(prefix: string, ...parts: string[]): string {
  const joined = [prefix, ...parts]
    .map((p) => p.replace(/[^a-zA-Z0-9_-]/g, '_'))
    .join('_');
  if (joined.length <= 128) return joined;
  return joined.slice(0, 128);
}

export function makeDailyStockDocId(userId: string, date: string, productId: string): string {
  const uidPart = userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 28);
  const datePart = date.replace(/[^0-9-]/g, '');
  const prodPart = productId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return `${uidPart}_${datePart}_${prodPart}`.slice(0, 128);
}

export function makeClosingReportDocId(userId: string, date: string): string {
  const uidPart = userId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40);
  return `${uidPart}_${date}`.slice(0, 128);
}

export function generateRandomId(prefix = 'id'): string {
  const raw =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${raw}`.slice(0, 64);
}

export function getStockStatus(
  quantity: number,
  minStock: number
): 'Available' | 'Low Stock' | 'Out of Stock' {
  if (quantity <= 0) return 'Out of Stock';
  if (quantity <= minStock) return 'Low Stock';
  return 'Available';
}

export function buildDailyStockIndex(
  dailyStocks: DailyStock[]
): Map<string, DailyStock[]> {
  const map = new Map<string, DailyStock[]>();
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

export function computeProductSnapshotForDate(
  product: Product,
  targetDate: string,
  dailyIndex: Map<string, DailyStock[]>
): ProductDailySnapshot {
  const records = dailyIndex.get(product.id) || [];
  const exact = records.find((r) => r.date === targetDate);

  if (exact) {
    return {
      product,
      date: targetDate,
      openingStock: exact.openingStock,
      stockIn: exact.stockIn,
      stockOut: exact.stockOut,
      adjustmentNet: exact.adjustmentNet,
      closingStock: exact.closingStock,
      isClosed: exact.isClosed,
      status: getStockStatus(exact.closingStock, product.minStock),
    };
  }

  // Carry forward from most recent prior daily snapshot (handles missed days automatically)
  let priorRecord: DailyStock | undefined;
  for (let i = records.length - 1; i >= 0; i--) {
    if (records[i].date < targetDate) {
      priorRecord = records[i];
      break;
    }
  }

  // If no prior record exists on or before targetDate, check if targetDate is on/after product creation
  // If product has records only AFTER targetDate, opening before first record is 0.
  const carriedBalance = priorRecord
    ? priorRecord.closingStock
    : records.length === 0 && targetDate >= product.createdDate
    ? product.currentStock
    : 0;

  return {
    product,
    date: targetDate,
    openingStock: carriedBalance,
    stockIn: 0,
    stockOut: 0,
    adjustmentNet: 0,
    closingStock: carriedBalance,
    isClosed: false,
    status: getStockStatus(carriedBalance, product.minStock),
  };
}

export interface PeriodProductSummary {
  product: Product;
  openingStock: number;
  stockIn: number;
  stockOut: number;
  adjustmentNet: number;
  closingStock: number;
  status: 'Available' | 'Low Stock' | 'Out of Stock';
}

export function computePeriodProductSummaries(
  products: Product[],
  dailyIndex: Map<string, DailyStock[]>,
  startDate: string,
  endDate: string
): PeriodProductSummary[] {
  return products.map((product) => {
    const startSnap = computeProductSnapshotForDate(product, startDate, dailyIndex);
    const endSnap = computeProductSnapshotForDate(product, endDate, dailyIndex);
    const records = (dailyIndex.get(product.id) || []).filter(
      (r) => r.date >= startDate && r.date <= endDate
    );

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
      status: getStockStatus(endSnap.closingStock, product.minStock),
    };
  });
}

export interface UnitTotals {
  unit: string;
  openingStock: number;
  stockIn: number;
  stockOut: number;
  closingStock: number;
  productCount: number;
}

export function groupTotalsByUnit(
  summaries: Array<{
    product: Product;
    openingStock: number;
    stockIn: number;
    stockOut: number;
    closingStock: number;
  }>
): UnitTotals[] {
  const map = new Map<string, UnitTotals>();
  for (const item of summaries) {
    const unit = item.product.unit;
    const existing = map.get(unit) || {
      unit,
      openingStock: 0,
      stockIn: 0,
      stockOut: 0,
      closingStock: 0,
      productCount: 0,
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

export interface DuplicateMatch {
  conflictProduct: Product;
  reason: 'BARCODE_EXACT' | 'PRODUCT_SIGNATURE_EXACT' | 'NAME_AND_COMPANY_MATCH';
}

export function findDuplicateProduct(
  candidate: {
    name: string;
    category: string;
    company: string;
    unit: string;
    barcode?: string;
    excludeId?: string;
  },
  existingProducts: Product[]
): DuplicateMatch | null {
  const normName = normalizeText(candidate.name);
  const normCategory = normalizeText(candidate.category);
  const normCompany = normalizeText(candidate.company);
  const normUnit = normalizeText(candidate.unit);
  const cleanBarcode = candidate.barcode ? candidate.barcode.trim() : '';

  for (const p of existingProducts) {
    if (candidate.excludeId && p.id === candidate.excludeId) continue;

    if (cleanBarcode && p.barcode && p.barcode.trim() === cleanBarcode) {
      return { conflictProduct: p, reason: 'BARCODE_EXACT' };
    }

    const pName = normalizeText(p.name);
    const pCat = normalizeText(p.category);
    const pComp = normalizeText(p.company);
    const pUnit = normalizeText(p.unit);

    if (
      pName === normName &&
      pComp === normCompany &&
      pCat === normCategory &&
      pUnit === normUnit
    ) {
      return { conflictProduct: p, reason: 'PRODUCT_SIGNATURE_EXACT' };
    }

    if (pName === normName && pComp === normCompany && pUnit === normUnit) {
      return { conflictProduct: p, reason: 'NAME_AND_COMPANY_MATCH' };
    }
  }

  return null;
}

export function getActiveTransactions(transactions: StockTransaction[]): StockTransaction[] {
  return transactions.filter((t) => !t.isReversed);
}
