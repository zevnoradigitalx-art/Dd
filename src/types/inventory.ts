import type { Timestamp } from 'firebase/firestore';

export const DEFAULT_UNITS = [
  'PCS',
  'BOX',
  'PACK',
  'KG',
  'GRAM',
  'LTR',
  'DOZEN',
  'SET',
] as const;

export const FIELD_LIMITS = {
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
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
} as const;

export type DateFormatOption = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'DD MMM YYYY';

export type TransactionType = 'IN' | 'OUT' | 'ADJUSTMENT';

export type PhysicalCountStatus = 'Matched' | 'Shortage' | 'Excess';

export type AdjustmentSource = 'PHYSICAL_COUNT' | 'HISTORICAL_CORRECTION' | 'MANUAL_ADJUSTMENT';

export type ClosingStatus = 'CLOSED' | 'REOPENED_CORRECTED';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  businessName?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Product {
  id: string;
  userId: string;
  barcode?: string;
  name: string;
  normalizedName: string;
  category: string;
  company: string;
  unit: string;
  minStock: number;
  currentStock: number;
  createdDate: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Category {
  id: string;
  userId: string;
  name: string;
  normalizedName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Company {
  id: string;
  userId: string;
  name: string;
  normalizedName: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface UnitItem {
  id: string;
  userId: string;
  name: string;
  isDefault: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface DailyStock {
  id: string;
  userId: string;
  productId: string;
  date: string;
  unit: string;
  openingStock: number;
  stockIn: number;
  stockOut: number;
  adjustmentNet: number;
  closingStock: number;
  isClosed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface StockTransaction {
  id: string;
  userId: string;
  batchId: string;
  productId: string;
  type: TransactionType;
  quantity: number;
  unit: string;
  previousBalance: number;
  newBalance: number;
  date: string;
  time: string;
  note?: string;
  reference?: string;
  isReversed: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface PhysicalCount {
  id: string;
  userId: string;
  productId: string;
  date: string;
  unit: string;
  systemQuantity: number;
  physicalQuantity: number;
  difference: number;
  status: PhysicalCountStatus;
  reason?: string;
  applied: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface StockAdjustment {
  id: string;
  userId: string;
  productId: string;
  date: string;
  unit: string;
  previousQuantity: number;
  newQuantity: number;
  delta: number;
  reason: string;
  source: AdjustmentSource;
  createdAt: Timestamp;
}

export interface ClosingReport {
  id: string;
  userId: string;
  date: string;
  totalProducts: number;
  totalTransactions: number;
  physicalCheckedCount: number;
  differenceCount: number;
  status: ClosingStatus;
  note?: string;
  closedAt: Timestamp;
  updatedAt: Timestamp;
}

export interface AuditLog {
  id: string;
  userId: string;
  entityType: string;
  entityId: string;
  action: string;
  summary: string;
  date: string;
  createdAt: Timestamp;
}

export interface UserSettings {
  userId: string;
  businessName: string;
  dateFormat: DateFormatOption;
  defaultMinStock: number;
  updatedAt: Timestamp;
}

export type AppRoute =
  | 'dashboard'
  | 'products'
  | 'stock-overview'
  | 'stock-in'
  | 'stock-out'
  | 'physical-count'
  | 'daily-closing'
  | 'stock-history'
  | 'reports'
  | 'settings';

export interface ProductDailySnapshot {
  product: Product;
  date: string;
  openingStock: number;
  stockIn: number;
  stockOut: number;
  adjustmentNet: number;
  closingStock: number;
  isClosed: boolean;
  status: 'Available' | 'Low Stock' | 'Out of Stock';
}

export interface CartItem {
  product: Product;
  quantity: number;
}
