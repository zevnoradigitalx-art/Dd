import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit2,
  FileSpreadsheet,
  Plus,
  ScanBarcode,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { BarcodeScannerModal } from '../components/BarcodeScannerModal';
import { useAuth } from '../contexts/AuthContext';
import { useInventory } from '../contexts/InventoryContext';
import { DEFAULT_UNITS, FIELD_LIMITS, type Product } from '../types/inventory';
import {
  downloadProductImportTemplate,
  parseProductExcelFile,
  validateImportRow,
  type ImportedProductRow,
} from '../utils/excel';
import { findDuplicateProduct } from '../utils/ledger';

export const ProductsPage: React.FC = () => {
  const { settings } = useAuth();
  const {
    products,
    categories,
    companies,
    units,
    createProduct,
    updateProduct,
    deleteProduct,
    bulkImportProducts,
    addCustomUnit,
  } = useInventory();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [scannerMode, setScannerMode] = useState<'search' | 'form' | null>(null);

  // Form Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [barcode, setBarcode] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [company, setCompany] = useState('');
  const [unit, setUnit] = useState('PCS');
  const [minStock, setMinStock] = useState(settings?.defaultMinStock ?? 5);
  const [initialStock, setInitialStock] = useState(0);
  const [customUnitInput, setCustomUnitInput] = useState('');
  const [showCustomUnitBox, setShowCustomUnitBox] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Import Wizard
  const [importOpen, setImportOpen] = useState(false);
  const [importRows, setImportRows] = useState<ImportedProductRow[]>([]);
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [importSummary, setImportSummary] = useState<{
    total: number;
    valid: number;
    duplicate: number;
    invalid: number;
    imported: number;
  } | null>(null);

  const [page, setPage] = useState(1);
  const pageSize = 25;

  const availableUnits = useMemo(() => {
    const set = new Set<string>(DEFAULT_UNITS);
    units.forEach((u) => set.add(u.name));
    products.forEach((p) => set.add(p.unit));
    return Array.from(set).sort();
  }, [units, products]);

  const categoryOptions = useMemo(() => {
    const set = new Set<string>();
    categories.forEach((c) => set.add(c.name));
    products.forEach((p) => set.add(p.category));
    return Array.from(set).sort();
  }, [categories, products]);

  const companyOptions = useMemo(() => {
    const set = new Set<string>();
    companies.forEach((c) => set.add(c.name));
    products.forEach((p) => set.add(p.company));
    return Array.from(set).sort();
  }, [companies, products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.category !== categoryFilter) return false;
      if (companyFilter && p.company !== companyFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.barcode && p.barcode.toLowerCase().includes(q)) ||
        p.company.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, companyFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / pageSize));
  const pagedProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize);

  const liveDuplicateWarning = useMemo(() => {
    if (!formOpen || !name.trim() || !category.trim() || !company.trim() || !unit.trim()) {
      return null;
    }
    return findDuplicateProduct(
      {
        name,
        category,
        company,
        unit,
        barcode,
        excludeId: editingProduct?.id,
      },
      products
    );
  }, [formOpen, name, category, company, unit, barcode, editingProduct, products]);

  const openCreateForm = () => {
    setEditingProduct(null);
    setBarcode('');
    setName('');
    setCategory('');
    setCompany('');
    setUnit('PCS');
    setMinStock(settings?.defaultMinStock ?? 5);
    setInitialStock(0);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditForm = (p: Product) => {
    setEditingProduct(p);
    setBarcode(p.barcode || '');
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
    setCustomUnitInput('');
    setShowCustomUnitBox(false);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim() || !category.trim() || !company.trim() || !unit.trim()) {
      setFormError('Product Name, Category, Company Name, and Unit are required.');
      return;
    }
    if (liveDuplicateWarning) {
      setFormError(
        `Duplicate prevented: matches "${liveDuplicateWarning.conflictProduct.name}" (${liveDuplicateWarning.conflictProduct.company}).`
      );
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
          minStock,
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
          initialStock,
        });
        setFeedback(`Saved "${name.trim()}"`);
      }
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: Product) => {
    setFeedback(null);
    try {
      await deleteProduct(p.id);
      setFeedback(`Deleted "${p.name}"`);
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Cannot delete product');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setImportSummary(null);
    try {
      const parsed = await parseProductExcelFile(file, products, settings?.defaultMinStock ?? 5);
      setImportRows(parsed);
      setImportOpen(true);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Failed to read spreadsheet');
      setImportOpen(true);
    }
    e.target.value = '';
  };

  const updateImportRowField = (
    rowIndex: number,
    field: 'name' | 'category' | 'unit' | 'company' | 'barcode' | 'openingStock',
    val: string
  ) => {
    setImportRows((prev) => {
      const next = prev.map((r) =>
        r.rowIndex === rowIndex
          ? {
              ...r,
              [field]: field === 'openingStock' ? Math.max(0, Number(val) || 0) : val,
            }
          : r
      );
      return next.map((r) => {
        if (r.status === 'SKIPPED') return r;
        const v = validateImportRow(r, products, next);
        return {
          ...r,
          ...v,
          resolution: v.status === 'VALID' ? 'PENDING' : r.resolution,
        };
      });
    });
  };

  const skipImportRow = (rowIndex: number) => {
    setImportRows((prev) =>
      prev.map((r) =>
        r.rowIndex === rowIndex ? { ...r, status: 'SKIPPED', resolution: 'SKIP' } : r
      )
    );
  };

  const handleCommitImport = async () => {
    setImporting(true);
    setImportError(null);
    try {
      const validRows = importRows.filter((r) => r.status === 'VALID');
      const importedCount = await bulkImportProducts(validRows);
      setImportSummary({
        total: importRows.length,
        valid: validRows.length,
        duplicate: importRows.filter((r) => r.status === 'DUPLICATE').length,
        invalid: importRows.filter((r) => r.status === 'INVALID').length,
        imported: importedCount,
      });
      setImportRows([]);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setImporting(false);
    }
  };

  const importStats = useMemo(() => {
    return {
      total: importRows.length,
      valid: importRows.filter((r) => r.status === 'VALID').length,
      duplicate: importRows.filter((r) => r.status === 'DUPLICATE').length,
      invalid: importRows.filter((r) => r.status === 'INVALID').length,
      skipped: importRows.filter((r) => r.status === 'SKIPPED').length,
    };
  }, [importRows]);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Product Catalog</h2>
            <p className="text-xs text-slate-500">
              {products.length} saved products · Duplicate &amp; barcode protection active
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadProductImportTemplate()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              Template
            </button>

            <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              Import Excel / CSV
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>

            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by product name, barcode, or company..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <button
              type="button"
              onClick={() => setScannerMode('search')}
              aria-label="Scan barcode to search"
              title="Scan Barcode"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            >
              <ScanBarcode className="w-5 h-5" />
            </button>
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={companyFilter}
              onChange={(e) => {
                setCompanyFilter(e.target.value);
                setPage(1);
              }}
              className="w-full py-2.5 px-3 rounded-lg border border-slate-300 text-sm bg-white"
            >
              <option value="">All Companies</option>
              {companyOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {feedback && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700 flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-700">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Product Table (Desktop) & Cards (Mobile) */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {pagedProducts.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-700">No products match your criteria.</p>
            <p className="text-xs text-slate-500">
              Add a product manually or import an Excel/CSV catalog to get started.
            </p>
            <button
              type="button"
              onClick={openCreateForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-xs font-medium text-white hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
              Create First Product
            </button>
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Barcode</th>
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Unit</th>
                    <th className="py-3 px-4 text-right">Current Stock</th>
                    <th className="py-3 px-4 text-right">Min Stock</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {pagedProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-mono-num text-xs text-slate-500">
                        {p.barcode || '—'}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-slate-900">{p.name}</td>
                      <td className="py-2.5 px-4 text-slate-600">{p.category}</td>
                      <td className="py-2.5 px-4 text-slate-600">{p.company}</td>
                      <td className="py-2.5 px-4 font-mono-num text-xs font-medium text-slate-700">
                        {p.unit}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num font-semibold text-slate-900">
                        {p.currentStock}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono-num text-slate-500">
                        {p.minStock}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditForm(p)}
                            className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                            title="Edit Product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p)}
                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-slate-100">
              {pagedProducts.map((p) => (
                <div key={p.id} className="p-3.5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs text-slate-500 truncate">
                        {p.company} · {p.category}
                      </p>
                    </div>
                    <span className="font-mono-num text-sm font-bold text-slate-900 whitespace-nowrap">
                      {p.currentStock} {p.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-mono-num text-xs text-slate-500 truncate">
                      {p.barcode ? `Barcode: ${p.barcode}` : `Min: ${p.minStock} ${p.unit}`}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(p)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="px-3 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <span>
                  Page {page} of {totalPages} ({filteredProducts.length} products)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
            <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-4 sm:p-5 space-y-4">
              {formError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {formError}
                </div>
              )}

              {liveDuplicateWarning && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Potential Duplicate Detected</p>
                    <p>
                      Matches existing product &ldquo;{liveDuplicateWarning.conflictProduct.name}&rdquo; (
                      {liveDuplicateWarning.conflictProduct.company} ·{' '}
                      {liveDuplicateWarning.conflictProduct.unit}).
                    </p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Barcode Number (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.BARCODE_MAX}
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value)}
                    placeholder="EAN-13, UPC, or Code 128"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                  />
                  <button
                    type="button"
                    onClick={() => setScannerMode('form')}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                    title="Scan Barcode"
                  >
                    <ScanBarcode className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.NAME_MAX}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Heavy Duty Bearing 6205"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    list="product-category-list"
                    maxLength={FIELD_LIMITS.CATEGORY_MAX}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Select or type category"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <datalist id="product-category-list">
                    {categoryOptions.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    list="product-company-list"
                    maxLength={FIELD_LIMITS.COMPANY_MAX}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Select or type company"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <datalist id="product-company-list">
                    {companyOptions.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Unit *
                  </label>
                  <div className="flex gap-1.5">
                    <select
                      value={unit}
                      onChange={(e) => setUnit(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-sm bg-white"
                    >
                      {availableUnits.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowCustomUnitBox((v) => !v)}
                      title="Add Custom Unit"
                      className="px-2.5 py-2 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Minimum Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={minStock}
                    onChange={(e) => setMinStock(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                  />
                </div>

                {!editingProduct && (
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Opening Stock
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={initialStock}
                      onChange={(e) => setInitialStock(Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono-num"
                    />
                  </div>
                )}
              </div>

              {showCustomUnitBox && (
                <div className="flex gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <input
                    type="text"
                    maxLength={FIELD_LIMITS.UNIT_MAX}
                    value={customUnitInput}
                    onChange={(e) => setCustomUnitInput(e.target.value)}
                    placeholder="Custom unit (e.g. ROLL, BAG, CARTON)"
                    className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomUnit}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
                  >
                    Add Unit
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !!liveDuplicateWarning}
                  className="px-5 py-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Import Preview & Conflict Resolution Modal */}
      {importOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto">
          <div className="w-full max-w-5xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-semibold text-slate-900">
                  Excel Product Import &amp; Conflict Resolution
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setImportOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {importError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                  {importError}
                </div>
              )}

              {importSummary && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>Import Complete</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 text-xs">
                    <div>Total Rows: <strong className="font-mono-num">{importSummary.total}</strong></div>
                    <div>Valid Rows: <strong className="font-mono-num">{importSummary.valid}</strong></div>
                    <div>Duplicates: <strong className="font-mono-num">{importSummary.duplicate}</strong></div>
                    <div>Invalid: <strong className="font-mono-num">{importSummary.invalid}</strong></div>
                    <div>Successfully Imported: <strong className="font-mono-num text-emerald-800">{importSummary.imported}</strong></div>
                  </div>
                </div>
              )}

              {importRows.length > 0 && (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Total Rows</span>
                      <div className="text-lg font-bold font-mono-num">{importStats.total}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
                      <span className="text-emerald-700">Valid Rows</span>
                      <div className="text-lg font-bold font-mono-num text-emerald-800">{importStats.valid}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                      <span className="text-amber-700">Duplicate Conflicts</span>
                      <div className="text-lg font-bold font-mono-num text-amber-800">{importStats.duplicate}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200">
                      <span className="text-red-700">Invalid Rows</span>
                      <div className="text-lg font-bold font-mono-num text-red-800">{importStats.invalid}</div>
                    </div>
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                      <span className="text-slate-500">Skipped</span>
                      <div className="text-lg font-bold font-mono-num">{importStats.skipped}</div>
                    </div>
                  </div>

                  <div className="max-h-[50vh] overflow-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                        <tr>
                          <th className="py-2.5 px-3">Row</th>
                          <th className="py-2.5 px-3">Product Name</th>
                          <th className="py-2.5 px-3">Category</th>
                          <th className="py-2.5 px-3">Company</th>
                          <th className="py-2.5 px-3">Unit</th>
                          <th className="py-2.5 px-3">Opening</th>
                          <th className="py-2.5 px-3">Barcode</th>
                          <th className="py-2.5 px-3">Validation / Conflict</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {importRows.map((r) => (
                          <tr
                            key={r.rowIndex}
                            className={
                              r.status === 'INVALID'
                                ? 'bg-red-50/60'
                                : r.status === 'DUPLICATE'
                                ? 'bg-amber-50/60'
                                : r.status === 'SKIPPED'
                                ? 'opacity-50 bg-slate-50'
                                : ''
                            }
                          >
                            <td className="py-2 px-3 font-mono-num">{r.rowIndex}</td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={r.name}
                                disabled={r.status === 'SKIPPED'}
                                onChange={(e) => updateImportRowField(r.rowIndex, 'name', e.target.value)}
                                className="w-40 px-2 py-1 rounded border border-slate-300 bg-white"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={r.category}
                                disabled={r.status === 'SKIPPED'}
                                onChange={(e) => updateImportRowField(r.rowIndex, 'category', e.target.value)}
                                className="w-28 px-2 py-1 rounded border border-slate-300 bg-white"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={r.company}
                                disabled={r.status === 'SKIPPED'}
                                onChange={(e) => updateImportRowField(r.rowIndex, 'company', e.target.value)}
                                className="w-32 px-2 py-1 rounded border border-slate-300 bg-white"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={r.unit}
                                disabled={r.status === 'SKIPPED'}
                                onChange={(e) => updateImportRowField(r.rowIndex, 'unit', e.target.value.toUpperCase())}
                                className="w-16 px-2 py-1 rounded border border-slate-300 bg-white font-mono-num"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="number"
                                min={0}
                                step="any"
                                value={r.openingStock}
                                disabled={r.status === 'SKIPPED'}
                                onChange={(e) => updateImportRowField(r.rowIndex, 'openingStock', e.target.value)}
                                className="w-20 px-2 py-1 rounded border border-slate-300 bg-white font-mono-num text-right"
                              />
                            </td>
                            <td className="py-2 px-3">
                              <input
                                type="text"
                                value={r.barcode}
                                disabled={r.status === 'SKIPPED'}
                                onChange={(e) => updateImportRowField(r.rowIndex, 'barcode', e.target.value)}
                                className="w-28 px-2 py-1 rounded border border-slate-300 bg-white font-mono-num"
                              />
                            </td>
                            <td className="py-2 px-3 max-w-xs">
                              {r.status === 'VALID' && (
                                <span className="font-medium text-emerald-700">Valid</span>
                              )}
                              {r.status === 'SKIPPED' && (
                                <span className="text-slate-500">Skipped</span>
                              )}
                              {r.status === 'INVALID' && (
                                <span className="text-red-700">{r.errors.join('; ')}</span>
                              )}
                              {r.status === 'DUPLICATE' && r.duplicateMatch && (
                                <div className="text-amber-800">
                                  <span className="font-semibold">Conflict:</span> Existing &ldquo;
                                  {r.duplicateMatch.conflictProduct.name}&rdquo; ({r.duplicateMatch.conflictProduct.company} ·{' '}
                                  {r.duplicateMatch.conflictProduct.unit})
                                  {r.duplicateMatch.conflictProduct.barcode
                                    ? ` [${r.duplicateMatch.conflictProduct.barcode}]`
                                    : ''}
                                  . Edit row fields to differentiate or skip.
                                </div>
                              )}
                            </td>
                            <td className="py-2 px-3 text-right">
                              {r.status !== 'SKIPPED' && (
                                <button
                                  type="button"
                                  onClick={() => skipImportRow(r.rowIndex)}
                                  className="px-2.5 py-1 rounded border border-slate-300 text-slate-700 hover:bg-slate-100"
                                >
                                  Skip
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <p className="text-xs text-slate-500">
                      Valid rows ({importStats.valid}) will be imported. Duplicate or invalid rows are never silently overwritten.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setImportOpen(false)}
                        className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        disabled={importing || importStats.valid === 0}
                        onClick={handleCommitImport}
                        className="px-5 py-2 rounded-lg bg-blue-600 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                      >
                        {importing ? 'Importing...' : `Import ${importStats.valid} Valid Products`}
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <BarcodeScannerModal
        isOpen={scannerMode !== null}
        onClose={() => setScannerMode(null)}
        onDetected={(code) => {
          if (scannerMode === 'form') {
            setBarcode(code);
          } else {
            setSearch(code);
            setPage(1);
          }
        }}
      />
    </div>
  );
};
