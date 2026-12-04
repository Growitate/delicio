import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Eye, ShoppingBag, Star } from 'lucide-react';
import { formatINR, getDefaultPack, isProductInStock } from '../data/products';
import { useCart } from '../context/CartContext';
import { TrustStrip } from './TrustStrip';

/**
 * Premium Dellicio Product Card:
 * - Flavour-specific subtle tint (Gold/Cream for Slightly Salty, Charcoal/Chilli for Pepper)
 * - Hover lift 6px, image scale 1.05, quick action reveal
 * - Pack size selector, struck-through MRP + auto-computed 10% offer price
 * - Star rating renders ONLY when real review data exists in localStorage
 * - Add to Cart button morphs to a green tick on click
 */
export function ProductCard({
  product,
  onQuickView,
  reviews = [],
  compactMobile = false,
  index = 0,
}) {
  const defaultPack = getDefaultPack(product);
  const [selectedPackId, setSelectedPackId] = useState(defaultPack.id);
  const [justAdded, setJustAdded] = useState(false);
  const { addItem } = useCart();
  const prefersReducedMotion = useReducedMotion();

  const activePack =
    product.packs.find((p) => p.id === selectedPackId) || defaultPack;

  // Compute average rating ONLY from real user reviews submitted for this product
  const productReviews = reviews.filter(
    (r) => r.productId === product.id || r.flavour === product.flavour
  );
  const hasRealReviews = productReviews.length > 0;
  const averageRating = hasRealReviews
    ? (
        productReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0) /
        productReviews.length
      ).toFixed(1)
    : null;

  const isPepper = product.flavour === 'Pepper';
  const inStock = isProductInStock(product);

  const handleAdd = () => {
    if (!inStock) return;
    addItem(product, activePack, 1, { openDrawer: true });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <motion.article
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.48, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -6 }}
      className={`group relative bg-white rounded-[24px] shadow-card hover:shadow-lift border border-peach/80 transition-shadow flex flex-col overflow-hidden`}
    >
      {/* Visual Stage with Organic Blob */}
      <div
        className={`relative ${product.theme.cardBg} ${
          compactMobile
            ? 'px-3.5 pt-11 pb-4 sm:px-6 sm:pt-14 sm:pb-6'
            : 'px-4 pt-12 pb-5 sm:px-7 sm:pt-14 sm:pb-7'
        } flex items-center justify-center overflow-hidden min-h-[245px] sm:min-h-[295px]`}
      >
        {/* Organic tinted blob behind pack */}
        <div
          aria-hidden="true"
          className="absolute w-44 h-44 xs:w-48 xs:h-48 sm:w-52 sm:h-52 rounded-[44%_56%_52%_48%/48%_42%_58%_52%] opacity-25 transition-transform duration-500 group-hover:scale-105"
          style={{
            backgroundColor: isPepper ? '#2B2B2B' : '#F2B632',
          }}
        />
        {isPepper && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 right-2 w-24 h-24 rounded-full bg-chilli/15 blur-xl"
          />
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
          <span
            className={`inline-flex items-center max-w-[62%] truncate ${
              compactMobile
                ? 'px-2.5 py-0.5 text-[10px] sm:px-3 sm:py-1 sm:text-[11px]'
                : 'px-3 py-1 text-[10px] xs:text-[11px]'
            } rounded-full font-bold uppercase tracking-[0.05em] shadow-xs ${product.theme.pillBg} ${product.theme.pillText}`}
          >
            {product.flavour}
          </span>
          <span
            className={`inline-flex items-center shrink-0 ${
              compactMobile
                ? 'px-2.5 py-0.5 text-[10px] sm:px-2.5 sm:py-1 sm:text-[11px]'
                : 'px-2.5 py-1 text-[10px] xs:text-[11px]'
            } rounded-full font-bold uppercase tracking-[0.04em] shadow-xs ${
              inStock ? 'bg-leaf text-white' : 'bg-chilli text-white'
            }`}
          >
            {inStock ? `${activePack.discountPercent}% OFF` : 'Out of Stock'}
          </span>
        </div>

        {/* Clickable Product Pack Photo */}
        <button
          type="button"
          onClick={() => onQuickView?.(product, activePack)}
          aria-label={`Inspect ${product.name}`}
          className="relative z-10 my-1 focus:outline-none"
        >
          <img
            src={product.images[0].src}
            alt={product.images[0].alt}
            width="320"
            height="475"
            loading="lazy"
            className={`${
              compactMobile
                ? 'h-[160px] xs:h-[175px] sm:h-[230px]'
                : 'h-[190px] xs:h-[205px] sm:h-[235px]'
            } w-auto mx-auto object-contain drop-shadow-[0_18px_22px_rgba(74,42,20,0.22)] transition-transform duration-500 ease-out group-hover:scale-105 ${
              inStock ? '' : 'opacity-65 grayscale-[25%]'
            }`}
          />
        </button>

        {/* Quick View slide-in chip on hover (always accessible via button below too) */}
        <div className="hidden sm:flex absolute bottom-3 inset-x-3 justify-center z-20 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none group-hover:pointer-events-auto">
          <button
            type="button"
            onClick={() => onQuickView?.(product, activePack)}
            className="min-h-[40px] px-4 rounded-full bg-white/95 hover:bg-brown hover:text-cream text-brown text-xs font-bold uppercase tracking-[0.07em] shadow-soft border border-peach inline-flex items-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Quick View</span>
          </button>
        </div>
      </div>

      {/* Product Info & Conversion Controls */}
      <div
        className={`flex-1 flex flex-col justify-between ${
          compactMobile ? 'p-3.5 sm:p-6' : 'p-4 xs:p-5 sm:p-6'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-dark">
              {product.grade}
            </span>

            {/* Star rating renders strictly when real review data exists */}
            {hasRealReviews && (
              <span
                className="inline-flex items-center gap-1 text-xs font-semibold text-brown"
                aria-label={`Rated ${averageRating} out of 5 from ${productReviews.length} review${productReviews.length > 1 ? 's' : ''}`}
              >
                <Star className="w-3.5 h-3.5 fill-gold text-gold" aria-hidden="true" />
                <span>{averageRating}</span>
                <span className="text-ink/55">({productReviews.length})</span>
              </span>
            )}
          </div>

          <h3
            className={`font-display font-bold text-brown mt-1.5 leading-snug ${
              compactMobile ? 'text-sm sm:text-xl' : 'text-base xs:text-lg sm:text-xl'
            }`}
          >
            <button
              type="button"
              onClick={() => onQuickView?.(product, activePack)}
              className="text-left hover:text-amber-dark transition-colors"
            >
              {product.name}
            </button>
          </h3>

          {/* Price Block + Add to Cart FIRST */}
          <div className="mt-3.5">
            <div className="flex items-baseline justify-between flex-wrap gap-2">
              <div className="flex items-baseline gap-2">
                <span
                  className={`font-display font-extrabold text-brown ${
                    compactMobile ? 'text-lg sm:text-2xl' : 'text-xl xs:text-2xl'
                  }`}
                >
                  {formatINR(activePack.offerPrice)}
                </span>
                <span className="text-xs sm:text-sm text-ink/50 line-through">
                  {formatINR(activePack.mrp)}
                </span>
              </div>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-leaf/10 text-[11px] sm:text-xs font-bold text-leaf">
                Save {formatINR(activePack.savings)}
              </span>
            </div>

            <div className={`mt-3.5 flex items-center gap-2.5 ${compactMobile ? 'flex-col sm:flex-row' : ''}`}>
              <motion.button
                type="button"
                disabled={!inStock}
                whileTap={prefersReducedMotion || !inStock ? undefined : { scale: 0.97 }}
                onClick={handleAdd}
                className={`${
                  compactMobile ? 'w-full sm:flex-1' : 'flex-1'
                } min-h-[46px] px-4 sm:px-5 rounded-full font-display font-bold text-xs xs:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                  !inStock
                    ? 'bg-ink/10 text-ink/50 cursor-not-allowed'
                    : justAdded
                      ? 'bg-leaf text-white'
                      : 'bg-amber hover:bg-amber-dark text-white shadow-sm'
                }`}
              >
                {!inStock ? (
                  <span>Out of Stock</span>
                ) : justAdded ? (
                  <>
                    <Check className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
                    <span>Added!</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                    <span>Add to Cart</span>
                  </>
                )}
              </motion.button>

              <button
                type="button"
                onClick={() => onQuickView?.(product, activePack)}
                aria-label={`Quick view ${product.name}`}
                className={`${
                  compactMobile ? 'w-full sm:w-auto' : 'shrink-0'
                } min-h-[46px] min-w-[46px] px-3.5 rounded-full border border-brown/25 hover:border-brown text-brown hover:bg-peach/50 inline-flex items-center justify-center gap-1.5 text-xs font-bold whitespace-nowrap transition-colors`}
              >
                <Eye className="w-4 h-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
                <span className={compactMobile ? 'sm:hidden' : 'hidden xs:inline sm:hidden'}>
                  Quick View
                </span>
              </button>
            </div>
          </div>

          {/* Description AFTER Price & Add to Cart */}
          <p
            className={`mt-3.5 text-ink/75 leading-relaxed ${
              compactMobile ? 'hidden sm:block text-sm' : 'text-[13px] xs:text-sm'
            }`}
          >
            {product.tagline}
          </p>
        </div>

        {/* Trust badges */}
        <TrustStrip
          variant="compact"
          className={`mt-4 pt-3 border-t border-peach/50 ${
            compactMobile ? 'hidden sm:flex' : 'flex'
          }`}
        />
      </div>
    </motion.article>
  );
}

export default ProductCard;
