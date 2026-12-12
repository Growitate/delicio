import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  X,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  MessageCircle,
  Leaf,
} from 'lucide-react';
import { DISCOUNT_PERCENT, formatINR, getDefaultPack, isProductInStock } from '../data/products';
import { SITE, buildWhatsAppLink } from '../data/site';
import {
  MAX_ORDER_WEIGHT_GRAMS,
  parseWeightToGrams,
  useCart,
} from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { TrustStrip } from './TrustStrip';

/**
 * Accessible Product Detail Modal / Slide-over supporting deep links (/shop/:slug).
 * Features:
 * - Image gallery with thumbnails
 * - Pack size selector & quantity stepper
 * - MRP struck through + 5% offer price
 * - Highlights, ingredients, nutrition placeholder table, storage tips
 * - Add to Cart + Order on WhatsApp
 * - Sticky mobile bottom CTA bar with live price & Add to Cart
 */
export function ProductModal({ product, initialPack = null, onClose }) {
  const { addItem } = useCart();
  const { createOrder } = useStore();
  const prefersReducedMotion = useReducedMotion();

  const [selectedPackId, setSelectedPackId] = useState(
    initialPack?.id || (product ? getDefaultPack(product).id : '')
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedPackId(initialPack?.id || getDefaultPack(product).id);
      setActiveImageIdx(0);
      setQuantity(1);
      setJustAdded(false);
    }
  }, [product, initialPack]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const activePack =
    product.packs.find((p) => p.id === selectedPackId) || getDefaultPack(product);
  const packWeightGrams = parseWeightToGrams(activePack.weight);
  const maxSelectableQty = Math.max(1, Math.floor(MAX_ORDER_WEIGHT_GRAMS / packWeightGrams));
  const lineOfferTotal = activePack.offerPrice * quantity;
  const lineMrpTotal = activePack.mrp * quantity;
  const lineSavings = lineMrpTotal - lineOfferTotal;
  const isPepper = product.flavour === 'Pepper';
  const inStock = isProductInStock(product);

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, activePack, quantity, { openDrawer: true });
    setJustAdded(true);
    setTimeout(() => {
      setJustAdded(false);
      onClose?.();
    }, 650);
  };

  const handleQuickWhatsAppOrder = () => {
    if (!inStock) return;
    createOrder({
      source: 'Quick Order (WhatsApp)',
      status: 'Pending',
      customer: { name: 'WhatsApp Quick Order', phone: '', address: '', pincode: '' },
      items: [
        {
          productId: product.id,
          name: product.name,
          shortName: product.shortName,
          flavour: product.flavour,
          weight: activePack.weight || '',
          quantity,
          mrp: activePack.mrp,
          offerPrice: activePack.offerPrice,
          image: product.images[0]?.src || '',
        },
      ],
    });
  };

  const singleWhatsAppUrl = buildWhatsAppLink(
    [
      `Hello ${SITE.parentCompany}! I would like to order:`,
      `*${product.name}*`,
      `Quantity: ${quantity}`,
      `Offer Price (${DISCOUNT_PERCENT}% off MRP): ${formatINR(lineOfferTotal)} (MRP ${formatINR(lineMrpTotal)})`,
      '',
      'Please share confirmation and delivery details. Thank you!',
    ].join('\n')
  );

  const currentImage = product.images[activeImageIdx] || product.images[0];

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-modal-title"
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-brown/50 backdrop-blur-sm"
        />

        {/* Modal Container */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-5xl h-[92dvh] max-h-[92dvh] md:h-auto md:max-h-[90dvh] bg-cream rounded-t-[28px] md:rounded-[28px] shadow-float overflow-hidden flex flex-col"
        >
          {/* Top Sticky Close Header */}
          <div className="flex items-center justify-between px-5 sm:px-7 py-4 bg-white border-b border-peach shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.07em] shrink-0 ${product.theme.pillBg} ${product.theme.pillText}`}
              >
                {product.flavour}
              </span>
              <span className="text-xs font-semibold text-brown/70 truncate hidden sm:inline">
                {product.grade} • Zero Oil • Zero Preservatives
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="w-11 h-11 rounded-full bg-cream hover:bg-peach text-brown inline-flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-8 py-5 sm:py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
              {/* LEFT: Image Gallery */}
              <div className="lg:col-span-5">
                <div
                  className={`relative rounded-[24px] ${product.theme.cardBg} border border-peach p-6 flex items-center justify-center aspect-[4/4.3] overflow-hidden`}
                >
                  <div
                    aria-hidden="true"
                    className="absolute w-56 h-56 rounded-full opacity-20"
                    style={{ backgroundColor: isPepper ? '#2B2B2B' : '#F2B632' }}
                  />
                  <img
                    src={currentImage.src}
                    alt={currentImage.alt}
                    width={currentImage.width}
                    height={currentImage.height}
                    className={`relative z-10 max-h-[340px] w-auto object-contain ${
                      activeImageIdx === 0
                        ? 'drop-shadow-[0_20px_24px_rgba(74,42,20,0.22)]'
                        : 'rounded-[20px] shadow-soft w-full h-full object-cover'
                    }`}
                  />
                  <span
                    className={`absolute top-4 right-4 z-20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-[0.06em] ${
                      inStock ? 'bg-leaf text-white' : 'bg-chilli text-white'
                    }`}
                  >
                    {inStock ? `${activePack.discountPercent}% OFF` : 'Out of Stock'}
                  </span>
                </div>

                {/* Thumbnails (only when multiple images exist) */}
                {product.images.length > 1 && (
                  <div className="mt-3.5 grid grid-cols-3 gap-2.5">
                    {product.images.map((img, idx) => {
                      const active = idx === activeImageIdx;
                      return (
                        <button
                          key={img.label}
                          type="button"
                          onClick={() => setActiveImageIdx(idx)}
                          aria-label={`View ${img.label}`}
                          aria-pressed={active}
                          className={`rounded-[16px] p-1.5 bg-white border-2 transition-all flex flex-col items-center gap-1 ${
                            active
                              ? 'border-amber shadow-sm'
                              : 'border-peach hover:border-amber/50 opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={img.src}
                            alt={img.alt}
                            width="120"
                            height="90"
                            loading="lazy"
                            className={`w-full h-16 rounded-[10px] ${
                              idx === 0 ? 'object-contain bg-cream/60 p-1' : 'object-cover'
                            }`}
                          />
                          <span className="text-[11px] font-semibold text-brown/80 truncate max-w-full">
                            {img.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* RIGHT: Full Product Info, Pack Size, Quantity & Specifications */}
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="text-eyebrow text-amber-dark">{SITE.brandName} by {SITE.parentCompany}</p>
                  <h2
                    id="product-modal-title"
                    className="font-display font-extrabold text-2xl sm:text-3xl text-brown mt-1 leading-tight"
                  >
                    {product.name}
                  </h2>

                  {/* Price Block */}
                  <div className="mt-4 flex flex-wrap items-baseline gap-3">
                    <span className="font-display font-extrabold text-3xl text-brown">
                      {formatINR(lineOfferTotal)}
                    </span>
                    <span className="text-base text-ink/50 line-through">
                      MRP {formatINR(lineMrpTotal)}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-leaf-light text-leaf text-xs font-bold">
                      You save {formatINR(lineSavings)} ({DISCOUNT_PERCENT}% off)
                    </span>
                  </div>
                  <p className="text-xs text-ink/60 mt-1">
                    Inclusive of all taxes • Placeholder MRP configurable in data file
                  </p>
                </div>

                {/* Quantity Row */}
                <div className="flex items-center justify-between gap-4 bg-white rounded-[20px] p-4 border border-peach">
                  <div>
                    <span className="text-eyebrow text-brown/75 block">
                      Quantity
                    </span>
                    <span className="text-[11px] text-ink/55">
                      Max 2 kg per single order
                    </span>
                  </div>
                  <div className="inline-flex items-center rounded-full border border-peach bg-cream p-1">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="w-10 h-10 rounded-full hover:bg-white text-brown inline-flex items-center justify-center transition-colors"
                    >
                      <Minus className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                    <span className="w-11 text-center font-display font-bold text-base text-brown tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      disabled={quantity >= maxSelectableQty}
                      onClick={() => setQuantity((q) => Math.min(maxSelectableQty, q + 1))}
                      aria-label="Increase quantity"
                      className="w-10 h-10 rounded-full hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed text-brown inline-flex items-center justify-center transition-colors"
                    >
                      <Plus className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                {/* Desktop / Tablet Primary CTAs */}
                <div className="space-y-3">
                  {!inStock && (
                    <div className="rounded-[16px] bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-chilli">
                      Currently Out of Stock — check back soon or explore our other flavours.
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      disabled={!inStock}
                      onClick={handleAddToCart}
                      className={`flex-1 min-h-[50px] px-6 rounded-full font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-colors ${
                        !inStock
                          ? 'bg-ink/10 text-ink/50 cursor-not-allowed'
                          : justAdded
                            ? 'bg-leaf text-white'
                            : 'bg-amber hover:bg-amber-dark text-white shadow-card'
                      }`}
                    >
                      {!inStock ? (
                        <span>Out of Stock</span>
                      ) : justAdded ? (
                        <>
                          <Check className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                          <span>Added to Cart!</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                          <span>Add to Cart • {formatINR(lineOfferTotal)}</span>
                        </>
                      )}
                    </button>

                    {inStock ? (
                      <a
                        href={singleWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={handleQuickWhatsAppOrder}
                        className="min-h-[50px] px-6 rounded-full border-2 border-brown text-brown hover:bg-brown hover:text-cream font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <MessageCircle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Order on WhatsApp</span>
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="min-h-[50px] px-6 rounded-full border-2 border-ink/15 text-ink/40 font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 cursor-not-allowed"
                      >
                        <MessageCircle className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Unavailable</span>
                      </button>
                    )}
                  </div>

                  {/* Trust Badges near CTA */}
                  <TrustStrip variant="compact" className="pt-1" />
                </div>

                {/* Concise 1-2 line Description */}
                <div className="pt-3 border-t border-peach">
                  <p className="text-[15px] text-ink/85 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Ingredients */}
                <div className="bg-white rounded-[20px] p-4 border border-peach">
                  <div className="flex items-center gap-2 font-display font-bold text-sm text-brown mb-2.5">
                    <Leaf className="w-4 h-4 text-leaf" strokeWidth={1.75} aria-hidden="true" />
                    <span>Ingredients</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-ink/80">
                    {product.ingredients.map((ing) => (
                      <li key={ing}>• {ing}</li>
                    ))}
                    <li className="text-leaf font-medium">
                      • Zero added oil &amp; zero artificial preservatives
                    </li>
                  </ul>
                  <p className="text-xs text-ink/60 mt-2.5">{product.allergenNote}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sticky Mobile Bottom Bar for Product View (flex footer, safe-area padded) */}
          <div className="md:hidden shrink-0 bg-white/95 backdrop-blur-md border-t border-peach px-4 pt-3 pb-safe flex items-center justify-between gap-3 shadow-float">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display font-extrabold text-xl text-brown">
                  {formatINR(lineOfferTotal)}
                </span>
                <span className="text-xs text-ink/50 line-through">
                  {formatINR(lineMrpTotal)}
                </span>
              </div>
              <p className="text-[11px] font-semibold text-leaf">
                Qty {quantity} • {DISCOUNT_PERCENT}% OFF
              </p>
            </div>
            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className={`min-h-[46px] px-5 rounded-full font-display font-bold text-sm inline-flex items-center gap-2 shrink-0 ${
                !inStock
                  ? 'bg-ink/10 text-ink/50 cursor-not-allowed'
                  : justAdded
                    ? 'bg-leaf text-white'
                    : 'bg-amber text-white shadow-sm'
              }`}
            >
              {!inStock ? (
                <span>Out of Stock</span>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

export default ProductModal;
