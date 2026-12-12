import { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Check, Package } from 'lucide-react';
import {
  DISCOUNT_PERCENT,
  PRESET_IMAGES,
  PRODUCT_THEMES,
  calculateOfferPrice,
  formatINR,
  getDefaultPack,
  resolveProductImage,
} from '../../data/products';

function slugify(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function ProductFormModal({
  isOpen,
  editingProduct = null,
  onClose,
  onSave,
  onUploadImage,
}) {
  const fileInputRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    name: '',
    shortName: '',
    slug: '',
    flavour: '',
    flavourTag: '',
    grade: 'W240 Jumbo Whole',
    mrp: 480,
    weight: '',
    themeKey: 'gold',
    imageSrc: 'preset:slightly-salty-pack',
    tagline: '',
    description: '',
    ingredientsText: 'Handpicked W240 Cashew Nuts\nEdible Salt',
    inStock: true,
    stockQty: 25,
  });

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingProduct) {
      const defPack = getDefaultPack(editingProduct);
      const firstImg = editingProduct.images?.[0];
      setForm({
        name: editingProduct.name || '',
        shortName: editingProduct.shortName || '',
        slug: editingProduct.slug || '',
        flavour: editingProduct.flavour || '',
        flavourTag: editingProduct.flavourTag || '',
        grade: editingProduct.grade || 'W240 Jumbo Whole',
        mrp: defPack?.mrp ?? 480,
        weight: defPack?.weight || '',
        themeKey: editingProduct.themeKey || 'gold',
        imageSrc: firstImg?.rawSrc || firstImg?.src || 'preset:slightly-salty-pack',
        tagline: editingProduct.tagline || '',
        description: editingProduct.description || '',
        ingredientsText: Array.isArray(editingProduct.ingredients)
          ? editingProduct.ingredients.join('\n')
          : 'Handpicked W240 Cashew Nuts',
        inStock: editingProduct.inStock !== false,
        stockQty: typeof editingProduct.stockQty === 'number' ? editingProduct.stockQty : 25,
      });
    } else {
      setForm({
        name: '',
        shortName: '',
        slug: '',
        flavour: '',
        flavourTag: '',
        grade: 'W240 Jumbo Whole',
        mrp: 480,
        weight: '',
        themeKey: 'gold',
        imageSrc: 'preset:slightly-salty-pack',
        tagline: '',
        description: '',
        ingredientsText: 'Handpicked W240 Cashew Nuts\nNatural Seasoning',
        inStock: true,
        stockQty: 30,
      });
    }
  }, [isOpen, editingProduct]);

  if (!isOpen) return null;

  const numericMrp = Math.max(1, Math.round(Number(form.mrp) || 0));
  const computedOffer = calculateOfferPrice(numericMrp, DISCOUNT_PERCENT);
  const computedSavings = Math.max(0, numericMrp - computedOffer);
  const previewSrc = resolveProductImage(form.imageSrc);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WEBP).');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const uploadedUrl = await onUploadImage(file, form.slug || form.name || 'product');
      setForm((prev) => ({ ...prev, imageSrc: uploadedUrl }));
    } catch (err) {
      setError(err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (numericMrp <= 0) {
      setError('MRP must be greater than ₹0.');
      return;
    }

    setSaving(true);
    setError('');

    const ingredients = form.ingredientsText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const existingGallery = editingProduct?.images?.slice(1) || [];
    const primaryImage = {
      src: form.imageSrc.trim() || 'preset:slightly-salty-pack',
      alt: `${form.name.trim()} pack`,
      label: 'Front Pack',
      width: 400,
      height: 596,
    };

    const existingPackId = editingProduct ? getDefaultPack(editingProduct)?.id : undefined;

    const payload = {
      name: form.name.trim(),
      shortName: form.shortName.trim() || form.name.trim(),
      slug: slugify(form.slug || form.shortName || form.name),
      flavour: form.flavour.trim() || form.shortName.trim() || 'Classic',
      flavourTag: form.flavourTag.trim() || `${form.flavour.trim() || 'Signature'} Crunch`,
      grade: form.grade.trim() || 'W240 Jumbo Whole',
      themeKey: form.themeKey,
      tagline: form.tagline.trim() || form.description.trim(),
      description: form.description.trim() || form.tagline.trim(),
      ingredients: ingredients.length > 0 ? ingredients : ['Handpicked W240 Cashew Nuts'],
      images: [
        primaryImage,
        ...existingGallery.map((g) => ({
          ...g,
          src: g.rawSrc || g.src,
        })),
      ],
      packs: [
        {
          id: existingPackId || `${slugify(form.slug || form.name)}-standard`,
          weight: form.weight.trim(),
          mrp: numericMrp,
          isDefault: true,
        },
      ],
      inStock: form.inStock,
      stockQty: form.inStock ? Math.max(1, Number(form.stockQty) || 1) : 0,
    };

    try {
      await onSave(payload, editingProduct?.id || null);
      onClose();
    } catch (err) {
      setError(err?.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-brown/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-product-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[94dvh] sm:max-h-[92dvh] bg-cream rounded-t-[26px] sm:rounded-[26px] border border-peach shadow-float flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-peach flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="w-10 h-10 rounded-2xl bg-peach text-brown flex items-center justify-center">
              <Package className="w-5 h-5" />
            </span>
            <div>
              <h2
                id="admin-product-modal-title"
                className="font-display font-extrabold text-lg text-brown leading-tight"
              >
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h2>
              <p className="text-xs text-ink/60">
                Changes sync immediately to the live Dellicio storefront
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-full hover:bg-peach/60 text-brown inline-flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 pb-safe-lg space-y-5 sm:space-y-6">
          {error && (
            <div className="rounded-input bg-red-50 border border-red-200 px-4 py-3 text-xs font-semibold text-chilli">
              {error}
            </div>
          )}

          {/* Product Image Picker & Uploader */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="w-24 h-28 rounded-[16px] bg-cream border border-peach p-2 flex items-center justify-center shrink-0 overflow-hidden">
                <img
                  src={previewSrc}
                  alt="Product preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>

              <div className="flex-1 min-w-0 space-y-2.5 w-full">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[38px] px-4 rounded-full bg-brown hover:bg-brown-deep text-cream text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                  </button>
                  <span className="text-[11px] text-ink/55">
                    PNG, JPG or WEBP (max 10 MB) — or pick a preset below
                  </span>
                </div>

                <input
                  type="text"
                  value={form.imageSrc}
                  onChange={(e) => setForm((f) => ({ ...f, imageSrc: e.target.value }))}
                  placeholder="Image URL or preset key"
                  className="w-full min-h-[38px] px-3 rounded-input bg-cream/70 border border-peach text-xs text-ink focus:bg-white focus:border-amber focus:outline-none"
                />
              </div>
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-brown/70 mb-2 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Quick Dellicio Asset Presets</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_IMAGES.map((preset) => {
                  const selected = form.imageSrc === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, imageSrc: preset.key }))}
                      className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold border inline-flex items-center gap-1.5 transition-colors ${
                        selected
                          ? 'bg-amber/15 border-amber text-brown font-bold'
                          : 'bg-cream/60 border-peach text-ink/75 hover:border-amber/60'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 text-amber-dark" />}
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Core Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({
                    ...f,
                    name: val,
                    slug: editingProduct ? f.slug : slugify(val),
                  }));
                }}
                placeholder="e.g. Dellicio Roasted Cashews (Peri Peri)"
                className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Short Display Name
              </label>
              <input
                type="text"
                value={form.shortName}
                onChange={(e) => setForm((f) => ({ ...f, shortName: e.target.value }))}
                placeholder="e.g. Peri Peri"
                className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Flavour Label
              </label>
              <input
                type="text"
                value={form.flavour}
                onChange={(e) => setForm((f) => ({ ...f, flavour: e.target.value }))}
                placeholder="e.g. Slightly Salty, Pepper, Peri Peri"
                className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                URL Slug
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: slugify(e.target.value) }))}
                placeholder="e.g. peri-peri"
                className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm font-mono focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Cashew Grade
              </label>
              <input
                type="text"
                value={form.grade}
                onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value }))}
                placeholder="W240 Jumbo Whole"
                className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>
          </div>

          {/* Pricing & Inventory */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                  MRP (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={form.mrp}
                  onChange={(e) => setForm((f) => ({ ...f, mrp: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm font-bold text-brown tabular-nums focus:bg-white focus:border-amber focus:outline-none"
                />
                <p className="text-[11px] text-leaf font-semibold mt-1">
                  Offer: {formatINR(computedOffer)} ({DISCOUNT_PERCENT}% off · saves {formatINR(computedSavings)})
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                  Pack Weight (Optional)
                </label>
                <input
                  type="text"
                  value={form.weight}
                  onChange={(e) => setForm((f) => ({ ...f, weight: e.target.value }))}
                  placeholder="e.g. 250g"
                  className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm focus:bg-white focus:border-amber focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                  Card Colour Theme
                </label>
                <select
                  value={form.themeKey}
                  onChange={(e) => setForm((f) => ({ ...f, themeKey: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm text-brown focus:bg-white focus:border-amber focus:outline-none"
                >
                  {Object.entries(PRODUCT_THEMES).map(([key, theme]) => (
                    <option key={key} value={key}>
                      {theme.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-peach/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.07em] text-brown/80">
                  Inventory Status:
                </span>
                <div className="inline-flex rounded-full bg-cream p-1 border border-peach">
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        inStock: true,
                        stockQty: Math.max(1, Number(f.stockQty) || 25),
                      }))
                    }
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      form.inStock
                        ? 'bg-leaf text-white shadow-sm'
                        : 'text-brown/70 hover:text-brown'
                    }`}
                  >
                    In Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, inStock: false, stockQty: 0 }))}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                      !form.inStock
                        ? 'bg-chilli text-white shadow-sm'
                        : 'text-brown/70 hover:text-brown'
                    }`}
                  >
                    Out of Stock
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <label className="text-xs font-bold uppercase tracking-[0.07em] text-brown/80">
                  Stock Qty:
                </label>
                <input
                  type="number"
                  min="0"
                  disabled={!form.inStock}
                  value={form.inStock ? form.stockQty : 0}
                  onChange={(e) => {
                    const qty = Math.max(0, Number(e.target.value) || 0);
                    setForm((f) => ({ ...f, stockQty: qty, inStock: qty > 0 }));
                  }}
                  className="w-24 min-h-[38px] px-3 rounded-input bg-cream/70 border border-peach text-sm font-bold text-brown tabular-nums disabled:opacity-50 focus:bg-white focus:border-amber focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Copy & Ingredients */}
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Short Card Tagline
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm((f) => ({ ...f, tagline: e.target.value }))}
                placeholder="One-line highlight shown on product cards"
                className="w-full min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Full Product Description
              </label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Detailed description displayed in the product detail view"
                className="w-full p-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Ingredients (one per line)
              </label>
              <textarea
                rows={2}
                value={form.ingredientsText}
                onChange={(e) => setForm((f) => ({ ...f, ingredientsText: e.target.value }))}
                className="w-full p-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none resize-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-5 rounded-full border border-brown/25 text-brown hover:bg-peach/50 font-display font-bold text-sm transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="min-h-[44px] px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm shadow-sm transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
