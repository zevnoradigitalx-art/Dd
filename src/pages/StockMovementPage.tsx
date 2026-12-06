import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ScanBarcode,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { QuantityStepper } from '../components/QuantityStepper';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { FIELD_LIMITS, type AppRoute, type CartItem, type Product } from '../types/inventory';
import { formatDisplayDate, getTodayDateStr } from '../utils/dates';

interface StockMovementPageProps {
  mode: 'IN' | 'OUT';
  onNavigate: (route: AppRoute) => void;
}

export const StockMovementPage: React.FC<StockMovementPageProps> = ({
  mode,
  onNavigate,
}) => {
  const { settings } = useAuth();
  const { products, closingReports, submitStockBatch } = useInventory();

  const today = getTodayDateStr();
  const dateFormat = settings?.dateFormat || 'DD MMM YYYY';

  const [date, setDate] = useState(today);
  const [search, setSearch] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [draftQty, setDraftQty] = useState<Record<string, number>>({});
  const [cart, setCart] = useState<CartItem[]>([]);
  const [note, setNote] = useState('');
  const [reference, setReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [scannedMatch, setScannedMatch] = useState<Product | null>(null);

  const isClosedDay = useMemo(
    () => closingReports.some((r) => r.date === date && r.status === 'CLOSED'),
    [closingReports, date]
  );

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        p.company.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [products, search]);

  const getDraftQty = (p: Product) => {
    const val = draftQty[p.id];
    if (val !== undefined) return val;
    return mode === 'OUT' && p.currentStock <= 0 ? 0 : 1;
  };

  const setProductDraftQty = (productId: string, val: number) => {
    setDraftQty((prev) => ({ ...prev, [productId]: val }));
  };

  const handleAddToCart = (product: Product) => {
    setErrorMsg(null);
    const qty = getDraftQty(product);
    if (qty <= 0) {
      setErrorMsg(`Enter a quantity greater than 0 for "${product.name}".`);
      return;
    }

    const existingInCart = cart.find((c) => c.product.id === product.id)?.quantity || 0;
    const combinedQty = existingInCart + qty;

    if (mode === 'OUT') {
      if (product.currentStock <= 0) {
        setErrorMsg(`"${product.name}" has zero available stock and cannot be issued.`);
        return;
      }
      if (combinedQty > product.currentStock) {
        setErrorMsg(
          `Cannot issue ${combinedQty} ${product.unit} of "${product.name}". Available stock is ${product.currentStock} ${product.unit}.`
        );
        return;
      }
    }

    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product.id === product.id);
      if (idx >= 0) {
        return prev.map((c, i) =>
          i === idx ? { ...c, quantity: c.quantity + qty } : c
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    setDraftQty((prev) => ({ ...prev, [product.id]: 1 }));
    setScannedMatch(null);
  };

  const handleUpdateCartQty = (productId: string, nextQty: number) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((c) => c.product.id !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => {
        if (c.product.id !== productId) return c;
        const clamped =
          mode === 'OUT' ? Math.min(nextQty, c.product.currentStock) : nextQty;
        return { ...c, quantity: clamped };
      })
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  };

  const handleBarcodeDetected = (code: string) => {
    setErrorMsg(null);
    setSearch(code);
    const found = products.find(
      (p) => p.barcode && p.barcode.trim().toLowerCase() === code.trim().toLowerCase()
    );
    if (found) {
      setScannedMatch(found);
      if (mode === 'OUT' && found.currentStock <= 0) {
        setErrorMsg(`Scanned "${found.name}" has zero stock and cannot be issued.`);
      }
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
        reference,
      });
      setSuccessMsg(
        `${mode === 'IN' ? 'Stock In' : 'Stock Out'} saved (${cart.length} products, Ref: ${batchId.slice(0, 12).toUpperCase()}) on ${formatDisplayDate(date, dateFormat)}.`
      );
      setCart([]);
      setNote('');
      setReference('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save stock batch');
    } finally {
      setSubmitting(false);
    }
  };

  const cartUnitTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) {
      map.set(item.product.unit, (map.get(item.product.unit) || 0) + item.quantity);
    }
    return Array.from(map.entries());
  }, [cart]);

  const titleLabel = mode === 'IN' ? 'Stock In' : 'Stock Out';

  return (
    <div className="space-y-4 sm:space-y-6 pb-24 lg:pb-8">
      {/* Top Search & Barcode Bar */}
      <section className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900">
              {mode === 'IN' ? 'Record Stock Inward' : 'Record Stock Outward'}
            </h2>
            <p className="text-xs text-slate-500">
              {mode === 'IN'
                ? 'Search or scan saved products, set quantities, and save once.'
                : 'Issue available stock. Zero-stock and over-issue quantities are blocked automatically.'}
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <span>Entry Date:</span>
            <input
              type="date"
              value={date}
              max={today}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 font-mono-num text-xs min-w-0"
            />
          </label>
        </div>

        {isClosedDay && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Day <strong>{formatDisplayDate(date, dateFormat)}</strong> is closed and locked. Select an open date or use Authorized Historical Correction in Stock Overview.
          </div>
        )}

        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setScannedMatch(null);
              }}
              placeholder="Search saved product by name, barcode, or company..."
              className="w-full pl-11 pr-10 py-3.5 rounded-xl border border-slate-300 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setScannedMatch(null);
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            aria-label="Scan barcode"
            title="Scan Barcode"
            className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ScanBarcode className="w-5 h-5" />
          </button>
        </div>

        {scannedMatch && (
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-blue-700">Barcode Matched</p>
              <p className="text-sm font-bold text-slate-900">{scannedMatch.name}</p>
              <p className="text-xs text-slate-600">
                {scannedMatch.company} · Available:{' '}
                <strong className="font-mono-num">
                  {scannedMatch.currentStock} {scannedMatch.unit}
                </strong>
              </p>
            </div>
            <div className="flex items-center gap-3">
              <QuantityStepper
                value={getDraftQty(scannedMatch)}
                unit={scannedMatch.unit}
                min={0}
                max={mode === 'OUT' ? scannedMatch.currentStock : undefined}
                disabled={isClosedDay || (mode === 'OUT' && scannedMatch.currentStock <= 0)}
                onChange={(val) => setProductDraftQty(scannedMatch.id, val)}
              />
              <button
                type="button"
                disabled={
                  isClosedDay ||
                  (mode === 'OUT' && scannedMatch.currentStock <= 0) ||
                  getDraftQty(scannedMatch) <= 0
                }
                onClick={() => handleAddToCart(scannedMatch)}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                Add to Cart
              </button>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 flex items-center justify-between">
            <span>{errorMsg}</span>
            <button type="button" onClick={() => setErrorMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {successMsg && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMsg}
            </span>
            <button type="button" onClick={() => setSuccessMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>

      {/* Main Split: Product Selector (left) + Cart Review (right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Product List */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <span className="text-xs font-semibold text-slate-700">
              Saved Products ({filteredProducts.length})
            </span>
            {products.length === 0 && (
              <button
                type="button"
                onClick={() => onNavigate('products')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Add Products First
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No saved products found. Add products in Product Management first.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[640px] overflow-y-auto">
              {filteredProducts.map((p) => {
                const isZeroOut = mode === 'OUT' && p.currentStock <= 0;
                const qty = getDraftQty(p);
                const inCart = cart.find((c) => c.product.id === p.id);
                const remainingAvail =
                  mode === 'OUT' ? Math.max(0, p.currentStock - (inCart?.quantity || 0)) : undefined;

                return (
                  <div
                    key={p.id}
                    className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isZeroOut ? 'bg-slate-50/70 opacity-75' : 'hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                        {inCart && (
                          <span className="text-xs font-medium text-blue-600 whitespace-nowrap">
                            · {inCart.quantity} in cart
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {p.company} · {p.category}
                        {p.barcode ? ` · ${p.barcode}` : ''}
                      </p>
                      <p className="text-xs font-mono-num mt-1">
                        <span className="text-slate-500">Available: </span>
                        <span
                          className={`font-semibold ${
                            p.currentStock <= 0
                              ? 'text-red-600'
                              : p.currentStock <= p.minStock
                              ? 'text-amber-600'
                              : 'text-slate-900'
                          }`}
                        >
                          {p.currentStock} {p.unit}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0">
                      <QuantityStepper
                        value={qty}
                        unit={p.unit}
                        min={0}
                        max={remainingAvail}
                        disabled={isClosedDay || isZeroOut}
                        onChange={(val) => setProductDraftQty(p.id, val)}
                      />

                      <button
                        type="button"
                        disabled={
                          isClosedDay ||
                          isZeroOut ||
                          qty <= 0 ||
                          (remainingAvail !== undefined && qty > remainingAvail)
                        }
                        onClick={() => handleAddToCart(p)}
                        className="min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
                      >
                        {isZeroOut ? 'Zero Stock' : 'Add'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Review Cart */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-blue-600" />
              <span>{titleLabel} Review Cart ({cart.length})</span>
            </h3>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs text-slate-500 hover:text-red-600"
              >
                Clear All
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-500">
              Select products on the left or scan a barcode to add items to this {titleLabel} batch.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.product.id} className="py-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {item.product.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.product.company} · Current {item.product.currentStock} {item.product.unit}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromCart(item.product.id)}
                      className="p-1 text-slate-400 hover:text-red-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <QuantityStepper
                      value={item.quantity}
                      unit={item.product.unit}
                      min={1}
                      max={mode === 'OUT' ? item.product.currentStock : undefined}
                      onChange={(val) => handleUpdateCartQty(item.product.id, val)}
                    />
                    <span className="text-xs font-mono-num text-slate-600">
                      New:{' '}
                      <strong className="text-slate-900">
                        {mode === 'IN'
                          ? item.product.currentStock + item.quantity
                          : item.product.currentStock - item.quantity}{' '}
                        {item.product.unit}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cartUnitTotals.length > 0 && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
              <div className="font-semibold text-slate-700">Batch Totals by Unit</div>
              <div className="font-mono-num text-slate-900">
                {cartUnitTotals.map(([u, total]) => `${total} ${u}`).join(' · ')}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Reference (Optional)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.REFERENCE_MAX}
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                placeholder="PO / Invoice / Challan #"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Note (Optional)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.NOTE_MAX}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Supplier or issue note"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={submitting || cart.length === 0 || isClosedDay}
            onClick={handleSaveBatch}
            className="hidden lg:flex w-full min-h-[44px] items-center justify-center rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40 transition-colors"
          >
            {submitting
              ? `Saving ${titleLabel}...`
              : `Save ${titleLabel} (${cart.length} ${cart.length === 1 ? 'Product' : 'Products'})`}
          </button>
        </section>
      </div>

      {/* Mobile Sticky Bottom Save CTA */}
      <div className="mobile-sticky-cta lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-t border-slate-200 px-4 py-2.5">
        <button
          type="button"
          disabled={submitting || cart.length === 0 || isClosedDay}
          onClick={handleSaveBatch}
          className="w-full h-11 rounded-xl bg-blue-600 text-sm font-semibold text-white flex items-center justify-center shadow-sm active:scale-[0.99] disabled:opacity-40 transition-all"
        >
          {submitting
            ? `Saving ${titleLabel}...`
            : `Save ${titleLabel} (${cart.length} ${cart.length === 1 ? 'item' : 'items'})`}
        </button>
      </div>

      <BarcodeScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onDetected={handleBarcodeDetected}
      />
    </div>
  );
};
