import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AuditLog,
  CartItem,
  Category,
  ClosingReport,
  Company,
  DailyStock,
  PhysicalCount,
  Product,
  StockAdjustment,
  StockTransaction,
  UnitItem,
  UserSettings,
} from '../types/inventory';
import { FIELD_LIMITS } from '../types/inventory';
import { getCurrentTimeStr, getTodayDateStr } from '../utils/dates';
import type { ImportedProductRow } from '../utils/excel';
import {
  buildDailyStockIndex,
  computeProductSnapshotForDate,
  findDuplicateProduct,
  generateRandomId,
  makeClosingReportDocId,
  makeDailyStockDocId,
  makeSafeId,
  normalizeText,
  sanitizeString,
} from '../utils/ledger';
import { useAuth } from './AuthContext';

interface InventoryContextValue {
  products: Product[];
  categories: Category[];
  companies: Company[];
  units: UnitItem[];
  dailyStocks: DailyStock[];
  dailyIndex: Map<string, DailyStock[]>;
  transactions: StockTransaction[];
  physicalCounts: PhysicalCount[];
  adjustments: StockAdjustment[];
  closingReports: ClosingReport[];
  auditLogs: AuditLog[];
  loading: boolean;
  hasPendingSync: boolean;

  createProduct: (input: {
    name: string;
    category: string;
    company: string;
    unit: string;
    barcode?: string;
    minStock: number;
    initialStock?: number;
  }) => Promise<Product>;
  updateProduct: (
    productId: string,
    updates: {
      name: string;
      category: string;
      company: string;
      unit: string;
      barcode?: string;
      minStock: number;
    }
  ) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  bulkImportProducts: (rows: ImportedProductRow[]) => Promise<number>;

  submitStockBatch: (params: {
    type: 'IN' | 'OUT';
    items: CartItem[];
    date: string;
    note?: string;
    reference?: string;
  }) => Promise<string>;

  submitPhysicalCount: (params: {
    productId: string;
    date: string;
    physicalQuantity: number;
    reason: string;
    applyAdjustment: boolean;
  }) => Promise<void>;

  finalizeDailyClosing: (date: string, note?: string) => Promise<void>;

  setOpeningStocksBatch: (
    date: string,
    entries: Array<{ productId: string; openingStock: number; reason?: string }>
  ) => Promise<void>;

  applyHistoricalCorrection: (params: {
    date: string;
    productId: string;
    newQuantityForDay: number;
    mode: 'SET_CLOSING' | 'REVERSE_TRANSACTION';
    transactionId?: string;
    reason: string;
  }) => Promise<void>;

  addCategory: (name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addCompany: (name: string) => Promise<void>;
  deleteCompany: (id: string) => Promise<void>;
  addCustomUnit: (name: string) => Promise<void>;
  deleteCustomUnit: (id: string) => Promise<void>;
  updateSettings: (updates: Pick<UserSettings, 'businessName' | 'dateFormat' | 'defaultMinStock'>) => Promise<void>;
}

const InventoryContext = createContext<InventoryContextValue | null>(null);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, authReady, refreshProfile } = useAuth();
  const uid = user?.uid || null;

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [dailyStocks, setDailyStocks] = useState<DailyStock[]>([]);
  const [transactions, setTransactions] = useState<StockTransaction[]>([]);
  const [physicalCounts, setPhysicalCounts] = useState<PhysicalCount[]>([]);
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
  const [closingReports, setClosingReports] = useState<ClosingReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingFlags, setPendingFlags] = useState<Record<string, boolean>>({});

  useEffect(() => {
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

    const setPending = (key: string, val: boolean) => {
      setPendingFlags((prev) => (prev[key] === val ? prev : { ...prev, [key]: val }));
    };

    const subs = [
      onSnapshot(
        query(collection(db, 'products'), where('userId', '==', uid), limit(500)),
        { includeMetadataChanges: true },
        (snap) => {
          setPending('products', snap.metadata.hasPendingWrites);
          const list = snap.docs.map((d) => d.data() as Product);
          list.sort((a, b) => a.name.localeCompare(b.name));
          setProducts(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'products')
      ),
      onSnapshot(
        query(collection(db, 'categories'), where('userId', '==', uid), limit(200)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as Category);
          list.sort((a, b) => a.name.localeCompare(b.name));
          setCategories(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'categories')
      ),
      onSnapshot(
        query(collection(db, 'companies'), where('userId', '==', uid), limit(200)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as Company);
          list.sort((a, b) => a.name.localeCompare(b.name));
          setCompanies(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'companies')
      ),
      onSnapshot(
        query(collection(db, 'units'), where('userId', '==', uid), limit(100)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as UnitItem);
          list.sort((a, b) => a.name.localeCompare(b.name));
          setUnits(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'units')
      ),
      onSnapshot(
        query(collection(db, 'dailyStock'), where('userId', '==', uid), limit(2500)),
        { includeMetadataChanges: true },
        (snap) => {
          setPending('dailyStock', snap.metadata.hasPendingWrites);
          setDailyStocks(snap.docs.map((d) => d.data() as DailyStock));
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'dailyStock')
      ),
      onSnapshot(
        query(collection(db, 'stockTransactions'), where('userId', '==', uid), limit(1500)),
        { includeMetadataChanges: true },
        (snap) => {
          setPending('stockTransactions', snap.metadata.hasPendingWrites);
          const list = snap.docs.map((d) => d.data() as StockTransaction);
          list.sort((a, b) => {
            const cmp = b.date.localeCompare(a.date);
            if (cmp !== 0) return cmp;
            return b.time.localeCompare(a.time);
          });
          setTransactions(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'stockTransactions')
      ),
      onSnapshot(
        query(collection(db, 'physicalCounts'), where('userId', '==', uid), limit(500)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as PhysicalCount);
          list.sort((a, b) => b.date.localeCompare(a.date));
          setPhysicalCounts(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'physicalCounts')
      ),
      onSnapshot(
        query(collection(db, 'stockAdjustments'), where('userId', '==', uid), limit(500)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as StockAdjustment);
          list.sort((a, b) => b.date.localeCompare(a.date));
          setAdjustments(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'stockAdjustments')
      ),
      onSnapshot(
        query(collection(db, 'closingReports'), where('userId', '==', uid), limit(365)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as ClosingReport);
          list.sort((a, b) => b.date.localeCompare(a.date));
          setClosingReports(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'closingReports')
      ),
      onSnapshot(
        query(collection(db, 'auditLogs'), where('userId', '==', uid), limit(500)),
        (snap) => {
          const list = snap.docs.map((d) => d.data() as AuditLog);
          list.sort((a, b) => {
            const cmp = b.date.localeCompare(a.date);
            if (cmp !== 0) return cmp;
            const bSec = (b.createdAt as Timestamp | undefined)?.seconds || 0;
            const aSec = (a.createdAt as Timestamp | undefined)?.seconds || 0;
            return bSec - aSec;
          });
          setAuditLogs(list);
          markReady();
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'auditLogs')
      ),
    ];

    return () => subs.forEach((unsub) => unsub());
  }, [authReady, uid]);

  const dailyIndex = useMemo(() => buildDailyStockIndex(dailyStocks), [dailyStocks]);

  const hasPendingSync = useMemo(
    () => Object.values(pendingFlags).some(Boolean),
    [pendingFlags]
  );

  const ensureDimensionRecordsInBatch = (
    batch: ReturnType<typeof writeBatch>,
    currentUid: string,
    categoryName: string,
    companyName: string,
    unitName: string,
    seenCats: Set<string>,
    seenComps: Set<string>,
    seenUnits: Set<string>
  ) => {
    const normCat = normalizeText(categoryName);
    if (normCat && !seenCats.has(normCat)) {
      seenCats.add(normCat);
      const catId = makeSafeId('cat', currentUid.slice(0, 12), normCat.slice(0, 40));
      batch.set(doc(db, 'categories', catId), {
        id: catId,
        userId: currentUid,
        name: sanitizeString(categoryName, FIELD_LIMITS.CATEGORY_MAX),
        normalizedName: normCat.slice(0, FIELD_LIMITS.CATEGORY_MAX),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const normComp = normalizeText(companyName);
    if (normComp && !seenComps.has(normComp)) {
      seenComps.add(normComp);
      const compId = makeSafeId('comp', currentUid.slice(0, 12), normComp.slice(0, 40));
      batch.set(doc(db, 'companies', compId), {
        id: compId,
        userId: currentUid,
        name: sanitizeString(companyName, FIELD_LIMITS.COMPANY_MAX),
        normalizedName: normComp.slice(0, FIELD_LIMITS.COMPANY_MAX),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const cleanUnit = sanitizeString(unitName.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
    const normUnit = normalizeText(cleanUnit);
    if (normUnit && !seenUnits.has(normUnit)) {
      seenUnits.add(normUnit);
      const unitId = makeSafeId('unit', currentUid.slice(0, 12), normUnit.slice(0, 24));
      batch.set(doc(db, 'units', unitId), {
        id: unitId,
        userId: currentUid,
        name: cleanUnit,
        isDefault: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  };

  const createProduct: InventoryContextValue['createProduct'] = async (input) => {
    if (!uid) throw new Error('User must be signed in.');
    const cleanName = sanitizeString(input.name, FIELD_LIMITS.NAME_MAX);
    const cleanCategory = sanitizeString(input.category, FIELD_LIMITS.CATEGORY_MAX);
    const cleanCompany = sanitizeString(input.company, FIELD_LIMITS.COMPANY_MAX);
    const cleanUnit = sanitizeString(input.unit.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
    const cleanBarcode = input.barcode ? sanitizeString(input.barcode, FIELD_LIMITS.BARCODE_MAX) : '';
    const minStock = Math.max(0, Number(input.minStock) || 0);
    const initialStock = Math.max(0, Number(input.initialStock) || 0);

    const dup = findDuplicateProduct(
      {
        name: cleanName,
        category: cleanCategory,
        company: cleanCompany,
        unit: cleanUnit,
        barcode: cleanBarcode,
      },
      products
    );
    if (dup) {
      throw new Error(
        `Duplicate product detected: matches existing "${dup.conflictProduct.name}" (${dup.conflictProduct.company}).`
      );
    }

    const productId = generateRandomId('prod');
    const today = getTodayDateStr();
    const batch = writeBatch(db);

    const productPayload = {
      id: productId,
      userId: uid,
      ...(cleanBarcode ? { barcode: cleanBarcode } : {}),
      name: cleanName,
      normalizedName: normalizeText(cleanName).slice(0, FIELD_LIMITS.NAME_MAX),
      category: cleanCategory,
      company: cleanCompany,
      unit: cleanUnit,
      minStock,
      currentStock: initialStock,
      createdDate: today,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    batch.set(doc(db, 'products', productId), productPayload);

    const dsId = makeDailyStockDocId(uid, today, productId);
    batch.set(doc(db, 'dailyStock', dsId), {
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
      updatedAt: serverTimestamp(),
    });

    const seenCats = new Set(categories.map((c) => c.normalizedName));
    const seenComps = new Set(companies.map((c) => c.normalizedName));
    const seenUnits = new Set(units.map((u) => normalizeText(u.name)));
    ensureDimensionRecordsInBatch(batch, uid, cleanCategory, cleanCompany, cleanUnit, seenCats, seenComps, seenUnits);

    const logId = generateRandomId('log');
    batch.set(doc(db, 'auditLogs', logId), {
      id: logId,
      userId: uid,
      entityType: 'PRODUCT',
      entityId: productId,
      action: 'CREATE_PRODUCT',
      summary: sanitizeString(`Created product "${cleanName}" (${cleanCompany}, ${cleanUnit})`, FIELD_LIMITS.SUMMARY_MAX),
      date: today,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
      return productPayload as unknown as Product;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `products/${productId}`);
    }
  };

  const updateProduct: InventoryContextValue['updateProduct'] = async (productId, updates) => {
    if (!uid) throw new Error('User must be signed in.');
    const existing = products.find((p) => p.id === productId);
    if (!existing) throw new Error('Product not found.');

    const cleanName = sanitizeString(updates.name, FIELD_LIMITS.NAME_MAX);
    const cleanCategory = sanitizeString(updates.category, FIELD_LIMITS.CATEGORY_MAX);
    const cleanCompany = sanitizeString(updates.company, FIELD_LIMITS.COMPANY_MAX);
    const cleanUnit = sanitizeString(updates.unit.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
    const cleanBarcode = updates.barcode ? sanitizeString(updates.barcode, FIELD_LIMITS.BARCODE_MAX) : '';
    const minStock = Math.max(0, Number(updates.minStock) || 0);

    const dup = findDuplicateProduct(
      {
        name: cleanName,
        category: cleanCategory,
        company: cleanCompany,
        unit: cleanUnit,
        barcode: cleanBarcode,
        excludeId: productId,
      },
      products
    );
    if (dup) {
      throw new Error(`Conflicts with existing product "${dup.conflictProduct.name}".`);
    }

    const batch = writeBatch(db);
    batch.update(doc(db, 'products', productId), {
      barcode: cleanBarcode,
      name: cleanName,
      normalizedName: normalizeText(cleanName).slice(0, FIELD_LIMITS.NAME_MAX),
      category: cleanCategory,
      company: cleanCompany,
      unit: cleanUnit,
      minStock,
      updatedAt: serverTimestamp(),
    });

    const seenCats = new Set(categories.map((c) => c.normalizedName));
    const seenComps = new Set(companies.map((c) => c.normalizedName));
    const seenUnits = new Set(units.map((u) => normalizeText(u.name)));
    ensureDimensionRecordsInBatch(batch, uid, cleanCategory, cleanCompany, cleanUnit, seenCats, seenComps, seenUnits);

    const logId = generateRandomId('log');
    batch.set(doc(db, 'auditLogs', logId), {
      id: logId,
      userId: uid,
      entityType: 'PRODUCT',
      entityId: productId,
      action: 'UPDATE_PRODUCT',
      summary: sanitizeString(`Updated product "${cleanName}" metadata`, FIELD_LIMITS.SUMMARY_MAX),
      date: getTodayDateStr(),
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `products/${productId}`);
    }
  };

  const deleteProduct: InventoryContextValue['deleteProduct'] = async (productId) => {
    if (!uid) throw new Error('User must be signed in.');
    const existing = products.find((p) => p.id === productId);
    if (!existing) return;

    const hasHistory = transactions.some((t) => t.productId === productId);
    if (hasHistory) {
      throw new Error(
        'Cannot delete a product with recorded stock transactions. Audit history must be preserved.'
      );
    }

    try {
      await deleteDoc(doc(db, 'products', productId));
      const logId = generateRandomId('log');
      await setDoc(doc(db, 'auditLogs', logId), {
        id: logId,
        userId: uid,
        entityType: 'PRODUCT',
        entityId: productId,
        action: 'DELETE_PRODUCT',
        summary: sanitizeString(`Deleted unused product "${existing.name}"`, FIELD_LIMITS.SUMMARY_MAX),
        date: getTodayDateStr(),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  };

  const bulkImportProducts: InventoryContextValue['bulkImportProducts'] = async (rows) => {
    if (!uid) throw new Error('User must be signed in.');
    const validRows = rows.filter((r) => r.status === 'VALID' || (r.status === 'DUPLICATE' && r.resolution === 'KEEP_EDITED'));
    if (validRows.length === 0) return 0;

    const today = getTodayDateStr();
    const seenCats = new Set(categories.map((c) => c.normalizedName));
    const seenComps = new Set(companies.map((c) => c.normalizedName));
    const seenUnits = new Set(units.map((u) => normalizeText(u.name)));

    // Chunk at 120 products per writeBatch to stay well within Firestore's 500-op limit
    const chunkSize = 100;
    let importedCount = 0;

    for (let i = 0; i < validRows.length; i += chunkSize) {
      const chunk = validRows.slice(i, i + chunkSize);
      const batch = writeBatch(db);

      for (const r of chunk) {
        const productId = generateRandomId('prod');
        const cleanName = sanitizeString(r.name, FIELD_LIMITS.NAME_MAX);
        const cleanCategory = sanitizeString(r.category, FIELD_LIMITS.CATEGORY_MAX);
        const cleanCompany = sanitizeString(r.company, FIELD_LIMITS.COMPANY_MAX);
        const cleanUnit = sanitizeString(r.unit.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
        const cleanBarcode = r.barcode ? sanitizeString(r.barcode, FIELD_LIMITS.BARCODE_MAX) : '';

        const openingQty = Math.max(0, Number(r.openingStock) || 0);

        batch.set(doc(db, 'products', productId), {
          id: productId,
          userId: uid,
          ...(cleanBarcode ? { barcode: cleanBarcode } : {}),
          name: cleanName,
          normalizedName: normalizeText(cleanName).slice(0, FIELD_LIMITS.NAME_MAX),
          category: cleanCategory,
          company: cleanCompany,
          unit: cleanUnit,
          minStock: Math.max(0, Number(r.minStock) || 0),
          currentStock: openingQty,
          createdDate: today,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const dsId = makeDailyStockDocId(uid, today, productId);
        batch.set(doc(db, 'dailyStock', dsId), {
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
          updatedAt: serverTimestamp(),
        });

        ensureDimensionRecordsInBatch(
          batch,
          uid,
          cleanCategory,
          cleanCompany,
          cleanUnit,
          seenCats,
          seenComps,
          seenUnits
        );
        importedCount += 1;
      }

      const logId = generateRandomId('log');
      batch.set(doc(db, 'auditLogs', logId), {
        id: logId,
        userId: uid,
        entityType: 'IMPORT',
        entityId: generateRandomId('imp'),
        action: 'EXCEL_IMPORT',
        summary: sanitizeString(`Imported ${chunk.length} products from Excel workbook`, FIELD_LIMITS.SUMMARY_MAX),
        date: today,
        createdAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'products');
      }
    }

    return importedCount;
  };

  const submitStockBatch: InventoryContextValue['submitStockBatch'] = async ({
    type,
    items,
    date,
    note,
    reference,
  }) => {
    if (!uid) throw new Error('User must be signed in.');
    if (items.length === 0) throw new Error('No items in batch.');

    const closedReport = closingReports.find((r) => r.date === date && r.status === 'CLOSED');
    if (closedReport) {
      throw new Error(
        `Day ${date} is already closed. Use Authorized Historical Correction from Stock Overview or Daily Closing.`
      );
    }

    const batchId = generateRandomId('batch');
    const nowTime = getCurrentTimeStr();
    const cleanNote = note ? sanitizeString(note, FIELD_LIMITS.NOTE_MAX) : '';
    const cleanRef = reference ? sanitizeString(reference, FIELD_LIMITS.REFERENCE_MAX) : batchId.slice(0, 14).toUpperCase();

    try {
      await runTransaction(db, async (tx) => {
        // 1. Read all product and dailyStock docs upfront
        const reads = await Promise.all(
          items.map(async (item) => {
            const pRef = doc(db, 'products', item.product.id);
            const dsId = makeDailyStockDocId(uid, date, item.product.id);
            const dsRef = doc(db, 'dailyStock', dsId);
            const [pSnap, dsSnap] = await Promise.all([tx.get(pRef), tx.get(dsRef)]);
            return { item, pRef, pSnap, dsRef, dsId, dsSnap };
          })
        );

        // 2. Validate entire batch atomically before any writes
        for (const r of reads) {
          if (!r.pSnap.exists()) {
            throw new Error(`Product "${r.item.product.name}" no longer exists.`);
          }
          const prodData = r.pSnap.data() as Product;
          if (r.item.quantity <= 0 || !Number.isFinite(r.item.quantity)) {
            throw new Error(`Invalid quantity for "${prodData.name}".`);
          }
          if (type === 'OUT') {
            if (prodData.currentStock <= 0) {
              throw new Error(`"${prodData.name}" has zero stock and cannot be issued.`);
            }
            if (r.item.quantity > prodData.currentStock) {
              throw new Error(
                `Stock Out for "${prodData.name}" (${r.item.quantity} ${prodData.unit}) exceeds available stock (${prodData.currentStock} ${prodData.unit}).`
              );
            }
          }
          if (r.dsSnap.exists() && (r.dsSnap.data() as DailyStock).isClosed) {
            throw new Error(`"${prodData.name}" is already closed for ${date}.`);
          }
        }

        // 3. Perform atomic writes
        for (const r of reads) {
          const prodData = r.pSnap.data() as Product;
          const qty = r.item.quantity;
          const prevBalance = prodData.currentStock;
          const newBalance = type === 'IN' ? prevBalance + qty : prevBalance - qty;

          // Update master product balance
          tx.update(r.pRef, {
            currentStock: newBalance,
            updatedAt: serverTimestamp(),
          });

          // Determine opening stock for date
          if (r.dsSnap.exists()) {
            const ds = r.dsSnap.data() as DailyStock;
            const newIn = type === 'IN' ? ds.stockIn + qty : ds.stockIn;
            const newOut = type === 'OUT' ? ds.stockOut + qty : ds.stockOut;
            const newClosing = ds.openingStock + newIn - newOut + ds.adjustmentNet;
            if (newClosing < 0) {
              throw new Error(`Resulting closing stock for "${prodData.name}" on ${date} cannot be negative.`);
            }
            tx.update(r.dsRef, {
              stockIn: newIn,
              stockOut: newOut,
              closingStock: newClosing,
              updatedAt: serverTimestamp(),
            });
          } else {
            const snapForDate = computeProductSnapshotForDate(prodData, date, dailyIndex);
            const openingStock = snapForDate.openingStock;
            const stockIn = type === 'IN' ? qty : 0;
            const stockOut = type === 'OUT' ? qty : 0;
            const closingStock = openingStock + stockIn - stockOut;
            if (closingStock < 0) {
              throw new Error(`Resulting closing stock for "${prodData.name}" on ${date} cannot be negative.`);
            }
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
              updatedAt: serverTimestamp(),
            });
          }

          // Create transaction record
          const txId = generateRandomId('tx');
          tx.set(doc(db, 'stockTransactions', txId), {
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
            ...(cleanNote ? { note: cleanNote } : {}),
            reference: cleanRef,
            isReversed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        // Audit log entry for batch
        const logId = generateRandomId('log');
        tx.set(doc(db, 'auditLogs', logId), {
          id: logId,
          userId: uid,
          entityType: 'TRANSACTION_BATCH',
          entityId: batchId,
          action: type === 'IN' ? 'STOCK_IN' : 'STOCK_OUT',
          summary: sanitizeString(
            `${type === 'IN' ? 'Stock In' : 'Stock Out'} batch (${items.length} products) on ${date}`,
            FIELD_LIMITS.SUMMARY_MAX
          ),
          date,
          createdAt: serverTimestamp(),
        });
      });

      return batchId;
    } catch (error) {
      if (error instanceof Error && !error.message.includes('permission')) {
        throw error;
      }
      handleFirestoreError(error, OperationType.WRITE, 'stockTransactions');
    }
  };

  const submitPhysicalCount: InventoryContextValue['submitPhysicalCount'] = async ({
    productId,
    date,
    physicalQuantity,
    reason,
    applyAdjustment,
  }) => {
    if (!uid) throw new Error('User must be signed in.');
    const product = products.find((p) => p.id === productId);
    if (!product) throw new Error('Product not found.');

    const cleanQty = Math.max(0, Number(physicalQuantity));
    const cleanReason = sanitizeString(reason || 'Physical stock verification', FIELD_LIMITS.NOTE_MAX);

    try {
      await runTransaction(db, async (tx) => {
        const pRef = doc(db, 'products', productId);
        const dsId = makeDailyStockDocId(uid, date, productId);
        const dsRef = doc(db, 'dailyStock', dsId);

        const [pSnap, dsSnap] = await Promise.all([tx.get(pRef), tx.get(dsRef)]);
        if (!pSnap.exists()) throw new Error('Product not found.');
        const pData = pSnap.data() as Product;

        const snap = computeProductSnapshotForDate(pData, date, dailyIndex);
        const systemQty = dsSnap.exists()
          ? (dsSnap.data() as DailyStock).closingStock
          : snap.closingStock;
        const difference = cleanQty - systemQty;
        const status =
          difference === 0 ? 'Matched' : difference < 0 ? 'Shortage' : 'Excess';

        const countId = generateRandomId('pc');
        tx.set(doc(db, 'physicalCounts', countId), {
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
          updatedAt: serverTimestamp(),
        });

        if (applyAdjustment && difference !== 0) {
          const newProdStock = Math.max(0, pData.currentStock + difference);
          tx.update(pRef, {
            currentStock: newProdStock,
            updatedAt: serverTimestamp(),
          });

          if (dsSnap.exists()) {
            const ds = dsSnap.data() as DailyStock;
            const newAdj = ds.adjustmentNet + difference;
            const newClosing = ds.openingStock + ds.stockIn - ds.stockOut + newAdj;
            tx.update(dsRef, {
              adjustmentNet: newAdj,
              closingStock: Math.max(0, newClosing),
              updatedAt: serverTimestamp(),
            });
          } else {
            tx.set(dsRef, {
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
              updatedAt: serverTimestamp(),
            });
          }

          const adjId = generateRandomId('adj');
          tx.set(doc(db, 'stockAdjustments', adjId), {
            id: adjId,
            userId: uid,
            productId,
            date,
            unit: pData.unit,
            previousQuantity: systemQty,
            newQuantity: cleanQty,
            delta: difference,
            reason: cleanReason,
            source: 'PHYSICAL_COUNT',
            createdAt: serverTimestamp(),
          });

          const txId = generateRandomId('tx');
          tx.set(doc(db, 'stockTransactions', txId), {
            id: txId,
            userId: uid,
            batchId: countId,
            productId,
            type: 'ADJUSTMENT',
            quantity: Math.abs(difference),
            unit: pData.unit,
            previousBalance: systemQty,
            newBalance: cleanQty,
            date,
            time: getCurrentTimeStr(),
            note: cleanReason,
            reference: `PC-${difference > 0 ? '+' : ''}${difference}`,
            isReversed: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        const logId = generateRandomId('log');
        tx.set(doc(db, 'auditLogs', logId), {
          id: logId,
          userId: uid,
          entityType: 'PHYSICAL_COUNT',
          entityId: countId,
          action: applyAdjustment && difference !== 0 ? 'PHYSICAL_ADJUSTMENT_APPLIED' : 'PHYSICAL_COUNT_LOGGED',
          summary: sanitizeString(
            `Physical count for "${pData.name}" on ${date}: System ${systemQty}, Physical ${cleanQty} (${status})`,
            FIELD_LIMITS.SUMMARY_MAX
          ),
          date,
          createdAt: serverTimestamp(),
        });
      });
    } catch (error) {
      if (error instanceof Error && !error.message.includes('permission')) throw error;
      handleFirestoreError(error, OperationType.WRITE, 'physicalCounts');
    }
  };

  const finalizeDailyClosing: InventoryContextValue['finalizeDailyClosing'] = async (date, note) => {
    if (!uid) throw new Error('User must be signed in.');

    const activeProducts = products.filter((p) => p.createdDate <= date);
    const dayTxCount = transactions.filter((t) => t.date === date && !t.isReversed).length;
    const dayCounts = physicalCounts.filter((c) => c.date === date);
    const diffCount = dayCounts.filter((c) => c.difference !== 0).length;

    // Write dailyStock snapshots in chunks of 350
    const chunkSize = 350;
    for (let i = 0; i < activeProducts.length; i += chunkSize) {
      const chunk = activeProducts.slice(i, i + chunkSize);
      const batch = writeBatch(db);

      for (const product of chunk) {
        const snap = computeProductSnapshotForDate(product, date, dailyIndex);
        const dsId = makeDailyStockDocId(uid, date, product.id);
        const dsRef = doc(db, 'dailyStock', dsId);
        const existingRec = (dailyIndex.get(product.id) || []).find((r) => r.date === date);

        if (existingRec) {
          batch.update(dsRef, {
            isClosed: true,
            closingStock: snap.closingStock,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(dsRef, {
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
            updatedAt: serverTimestamp(),
          });
        }
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, 'dailyStock');
      }
    }

    const reportId = makeClosingReportDocId(uid, date);
    const existingReport = closingReports.find((r) => r.id === reportId);
    const batch = writeBatch(db);
    const cleanNote = note ? sanitizeString(note, FIELD_LIMITS.NOTE_MAX) : '';

    if (existingReport) {
      batch.update(doc(db, 'closingReports', reportId), {
        totalProducts: activeProducts.length,
        totalTransactions: dayTxCount,
        physicalCheckedCount: dayCounts.length,
        differenceCount: diffCount,
        status: 'CLOSED',
        ...(cleanNote ? { note: cleanNote } : {}),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(doc(db, 'closingReports', reportId), {
        id: reportId,
        userId: uid,
        date,
        totalProducts: activeProducts.length,
        totalTransactions: dayTxCount,
        physicalCheckedCount: dayCounts.length,
        differenceCount: diffCount,
        status: 'CLOSED',
        ...(cleanNote ? { note: cleanNote } : {}),
        closedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const logId = generateRandomId('log');
    batch.set(doc(db, 'auditLogs', logId), {
      id: logId,
      userId: uid,
      entityType: 'CLOSING_REPORT',
      entityId: reportId,
      action: 'DAILY_CLOSING',
      summary: sanitizeString(
        `Closed register for ${date}: ${activeProducts.length} products carried forward to next day opening`,
        FIELD_LIMITS.SUMMARY_MAX
      ),
      date,
      createdAt: serverTimestamp(),
    });

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `closingReports/${reportId}`);
    }
  };

  const applyHistoricalCorrection: InventoryContextValue['applyHistoricalCorrection'] = async ({
    date,
    productId,
    newQuantityForDay,
    mode,
    transactionId,
    reason,
  }) => {
    if (!uid) throw new Error('User must be signed in.');
    const product = products.find((p) => p.id === productId);
    if (!product) throw new Error('Product not found.');

    const cleanReason = sanitizeString(reason, FIELD_LIMITS.NOTE_MAX);
    if (!cleanReason) throw new Error('Correction reason is required.');

    const productRecords = [...(dailyIndex.get(productId) || [])].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    const affectedFutureRecords = productRecords.filter((r) => r.date > date);

    try {
      await runTransaction(db, async (tx) => {
        const pRef = doc(db, 'products', productId);
        const dsId = makeDailyStockDocId(uid, date, productId);
        const dsRef = doc(db, 'dailyStock', dsId);
        const reportId = makeClosingReportDocId(uid, date);
        const reportRef = doc(db, 'closingReports', reportId);

        const [pSnap, dsSnap, reportSnap, txSnap] = await Promise.all([
          tx.get(pRef),
          tx.get(dsRef),
          tx.get(reportRef),
          transactionId ? tx.get(doc(db, 'stockTransactions', transactionId)) : Promise.resolve(null),
        ]);

        const futureSnaps = await Promise.all(
          affectedFutureRecords.map((rec) => tx.get(doc(db, 'dailyStock', rec.id)))
        );

        if (!pSnap.exists()) throw new Error('Product not found.');
        const pData = pSnap.data() as Product;
        const currentSnap = computeProductSnapshotForDate(pData, date, dailyIndex);

        let targetClosing = Math.max(0, Number(newQuantityForDay));
        let newStockIn = currentSnap.stockIn;
        let newStockOut = currentSnap.stockOut;
        let newAdjNet = currentSnap.adjustmentNet;
        const opening = currentSnap.openingStock;

        if (mode === 'REVERSE_TRANSACTION' && txSnap && txSnap.exists()) {
          const oldTx = txSnap.data() as StockTransaction;
          if (oldTx.isReversed) throw new Error('This transaction has already been reversed.');
          if (oldTx.type === 'IN') {
            newStockIn = Math.max(0, newStockIn - oldTx.quantity);
          } else if (oldTx.type === 'OUT') {
            newStockOut = Math.max(0, newStockOut - oldTx.quantity);
          }
          targetClosing = opening + newStockIn - newStockOut + newAdjNet;
          if (targetClosing < 0) {
            throw new Error('Reversing this transaction would result in negative stock.');
          }
          tx.update(txSnap.ref, {
            isReversed: true,
            note: sanitizeString(`REVERSED: ${cleanReason}`, FIELD_LIMITS.NOTE_MAX),
            updatedAt: serverTimestamp(),
          });
        } else {
          // SET_CLOSING via controlled adjustment delta on that date
          const delta = targetClosing - currentSnap.closingStock;
          newAdjNet = currentSnap.adjustmentNet + delta;
        }

        const previousDayClosing = currentSnap.closingStock;
        const deltaApplied = targetClosing - previousDayClosing;

        if (dsSnap.exists()) {
          tx.update(dsRef, {
            stockIn: newStockIn,
            stockOut: newStockOut,
            adjustmentNet: newAdjNet,
            closingStock: targetClosing,
            updatedAt: serverTimestamp(),
          });
        } else {
          tx.set(dsRef, {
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
            updatedAt: serverTimestamp(),
          });
        }

        // Cascade recalculate all subsequent dailyStock records (> date)
        let rollingClosing = targetClosing;
        for (const fSnap of futureSnaps) {
          if (!fSnap.exists()) continue;
          const fData = fSnap.data() as DailyStock;
          const nextClosing = rollingClosing + fData.stockIn - fData.stockOut + fData.adjustmentNet;
          if (nextClosing < 0) {
            throw new Error(
              `Historical correction causes negative stock on ${fData.date}. Please adjust subsequent transactions first.`
            );
          }
          tx.update(fSnap.ref, {
            openingStock: rollingClosing,
            closingStock: nextClosing,
            updatedAt: serverTimestamp(),
          });
          rollingClosing = nextClosing;
        }

        // Update current product balance to latest rolled closing
        tx.update(pRef, {
          currentStock: rollingClosing,
          updatedAt: serverTimestamp(),
        });

        // Mark closing report as REOPENED_CORRECTED if that day had been closed
        if (reportSnap.exists()) {
          tx.update(reportRef, {
            status: 'REOPENED_CORRECTED',
            note: sanitizeString(`Corrected: ${cleanReason}`, FIELD_LIMITS.NOTE_MAX),
            updatedAt: serverTimestamp(),
          });
        }

        // Record immutable StockAdjustment
        const adjId = generateRandomId('adj');
        tx.set(doc(db, 'stockAdjustments', adjId), {
          id: adjId,
          userId: uid,
          productId,
          date,
          unit: pData.unit,
          previousQuantity: previousDayClosing,
          newQuantity: targetClosing,
          delta: deltaApplied,
          reason: cleanReason,
          source: 'HISTORICAL_CORRECTION',
          createdAt: serverTimestamp(),
        });

        // Record immutable AuditLog
        const logId = generateRandomId('log');
        tx.set(doc(db, 'auditLogs', logId), {
          id: logId,
          userId: uid,
          entityType: 'HISTORICAL_CORRECTION',
          entityId: productId,
          action: mode,
          summary: sanitizeString(
            `Historical correction on ${date} for "${pData.name}": ${previousDayClosing} -> ${targetClosing} ${pData.unit} (${affectedFutureRecords.length} subsequent days recalculated). Reason: ${cleanReason}`,
            FIELD_LIMITS.SUMMARY_MAX
          ),
          date,
          createdAt: serverTimestamp(),
        });
      });
    } catch (error) {
      if (error instanceof Error && !error.message.includes('permission')) throw error;
      handleFirestoreError(error, OperationType.WRITE, `dailyStock/${date}`);
    }
  };

  const addCategory = async (name: string) => {
    if (!uid) return;
    const clean = sanitizeString(name, FIELD_LIMITS.CATEGORY_MAX);
    const norm = normalizeText(clean);
    if (!norm) return;
    const id = makeSafeId('cat', uid.slice(0, 12), norm.slice(0, 40));
    try {
      await setDoc(doc(db, 'categories', id), {
        id,
        userId: uid,
        name: clean,
        normalizedName: norm,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `categories/${id}`);
    }
  };

  const deleteCategory = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `categories/${id}`);
    }
  };

  const addCompany = async (name: string) => {
    if (!uid) return;
    const clean = sanitizeString(name, FIELD_LIMITS.COMPANY_MAX);
    const norm = normalizeText(clean);
    if (!norm) return;
    const id = makeSafeId('comp', uid.slice(0, 12), norm.slice(0, 40));
    try {
      await setDoc(doc(db, 'companies', id), {
        id,
        userId: uid,
        name: clean,
        normalizedName: norm,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `companies/${id}`);
    }
  };

  const deleteCompany = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'companies', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `companies/${id}`);
    }
  };

  const addCustomUnit = async (name: string) => {
    if (!uid) return;
    const clean = sanitizeString(name.toUpperCase(), FIELD_LIMITS.UNIT_MAX);
    if (!clean) return;
    const id = makeSafeId('unit', uid.slice(0, 12), normalizeText(clean).slice(0, 24));
    try {
      await setDoc(doc(db, 'units', id), {
        id,
        userId: uid,
        name: clean,
        isDefault: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `units/${id}`);
    }
  };

  const deleteCustomUnit = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'units', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `units/${id}`);
    }
  };

  const updateSettings: InventoryContextValue['updateSettings'] = async (updates) => {
    if (!uid) return;
    try {
      await updateDoc(doc(db, 'settings', uid), {
        businessName: sanitizeString(updates.businessName, FIELD_LIMITS.BUSINESS_NAME_MAX),
        dateFormat: updates.dateFormat,
        defaultMinStock: Math.max(0, Number(updates.defaultMinStock) || 0),
        updatedAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'users', uid), {
        businessName: sanitizeString(updates.businessName, FIELD_LIMITS.BUSINESS_NAME_MAX),
        updatedAt: serverTimestamp(),
      });
      await refreshProfile();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `settings/${uid}`);
    }
  };

  const setOpeningStocksBatch: InventoryContextValue['setOpeningStocksBatch'] = async (
    date,
    entries
  ) => {
    if (!uid) throw new Error('User must be signed in.');
    if (entries.length === 0) return;

    const closedReport = closingReports.find((r) => r.date === date && r.status === 'CLOSED');
    if (closedReport) {
      throw new Error(
        `Day ${date} is closed. Use Action → Correct to adjust historical balances.`
      );
    }

    try {
      await runTransaction(db, async (tx) => {
        const prepared = await Promise.all(
          entries.map(async (entry) => {
            const pRef = doc(db, 'products', entry.productId);
            const dsId = makeDailyStockDocId(uid, date, entry.productId);
            const dsRef = doc(db, 'dailyStock', dsId);
            const futureRecords = [...(dailyIndex.get(entry.productId) || [])]
              .filter((r) => r.date > date)
              .sort((a, b) => a.date.localeCompare(b.date));

            const [pSnap, dsSnap, ...futureSnaps] = await Promise.all([
              tx.get(pRef),
              tx.get(dsRef),
              ...futureRecords.map((fr) => tx.get(doc(db, 'dailyStock', fr.id))),
            ]);
            return { entry, pRef, pSnap, dsRef, dsId, dsSnap, futureSnaps };
          })
        );

        for (const row of prepared) {
          if (!row.pSnap.exists()) continue;
          const pData = row.pSnap.data() as Product;
          const newOpening = Math.max(0, Number(row.entry.openingStock) || 0);
          const currentSnap = computeProductSnapshotForDate(pData, date, dailyIndex);
          const stockIn = row.dsSnap.exists() ? (row.dsSnap.data() as DailyStock).stockIn : currentSnap.stockIn;
          const stockOut = row.dsSnap.exists() ? (row.dsSnap.data() as DailyStock).stockOut : currentSnap.stockOut;
          const adjustmentNet = row.dsSnap.exists()
            ? (row.dsSnap.data() as DailyStock).adjustmentNet
            : currentSnap.adjustmentNet;
          const newClosing = newOpening + stockIn - stockOut + adjustmentNet;
          if (newClosing < 0) {
            throw new Error(
              `Opening stock ${newOpening} for "${pData.name}" causes negative closing after ${stockOut} Stock Out.`
            );
          }

          if (row.dsSnap.exists()) {
            tx.update(row.dsRef, {
              openingStock: newOpening,
              closingStock: newClosing,
              updatedAt: serverTimestamp(),
            });
          } else {
            tx.set(row.dsRef, {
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
              updatedAt: serverTimestamp(),
            });
          }

          let rollingClosing = newClosing;
          for (const fSnap of row.futureSnaps) {
            if (!fSnap.exists()) continue;
            const fData = fSnap.data() as DailyStock;
            const nextClosing = rollingClosing + fData.stockIn - fData.stockOut + fData.adjustmentNet;
            if (nextClosing < 0) {
              throw new Error(
                `Opening change for "${pData.name}" causes negative balance on ${fData.date}.`
              );
            }
            tx.update(fSnap.ref, {
              openingStock: rollingClosing,
              closingStock: nextClosing,
              updatedAt: serverTimestamp(),
            });
            rollingClosing = nextClosing;
          }

          tx.update(row.pRef, {
            currentStock: rollingClosing,
            updatedAt: serverTimestamp(),
          });
        }

        const logId = generateRandomId('log');
        tx.set(doc(db, 'auditLogs', logId), {
          id: logId,
          userId: uid,
          entityType: 'OPENING_STOCK',
          entityId: generateRandomId('open'),
          action: 'SET_OPENING_STOCK',
          summary: sanitizeString(
            `Updated Opening Stock for ${entries.length} products on ${date}`,
            FIELD_LIMITS.SUMMARY_MAX
          ),
          date,
          createdAt: serverTimestamp(),
        });
      });
    } catch (error) {
      if (error instanceof Error && !error.message.includes('permission')) throw error;
      handleFirestoreError(error, OperationType.WRITE, `dailyStock/${date}`);
    }
  };

  return (
    <InventoryContext.Provider
      value={{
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
        updateSettings,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) throw new Error('useInventory must be used inside InventoryProvider');
  return ctx;
}
