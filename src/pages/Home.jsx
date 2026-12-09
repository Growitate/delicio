import { useState, useMemo, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  Award,
  Scale,
  HeartHandshake,
  ArrowRight,
  MessageCircle,
  Percent,
} from 'lucide-react';
import { SITE, buildWhatsAppLink } from '../data/site';
import { useStore } from '../context/StoreContext';
import { PageMeta } from '../components/PageMeta';
import { Hero } from '../components/Hero';
import { TrustStrip } from '../components/TrustStrip';
import { SectionHeading } from '../components/SectionHeading';
import { ProductCard } from '../components/ProductCard';
import { FloatingAccents } from '../components/FloatingAccents';
import { useLocalStorage } from '../hooks/useLocalStorage';

const ProductModal = lazy(() => import('../components/ProductModal'));

const WHY_ICONS = {
  Sparkles,
  Award,
  Scale,
  HeartHandshake,
};

export default function Home() {
  const { products, flavourFilters } = useStore();
  const [activeFlavour, setActiveFlavour] = useState('All');
  const [modalState, setModalState] = useState({ product: null, pack: null });
  const [reviews] = useLocalStorage('dellicio_reviews_v1', []);
  const prefersReducedMotion = useReducedMotion();

  const visibleProducts = useMemo(() => {
    if (activeFlavour === 'All') return products;
    return products.filter((p) => p.flavour === activeFlavour);
  }, [activeFlavour, products]);

  const homeJsonLd = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: `${SITE.brandName} by ${SITE.parentCompany}`,
      description: SITE.whyDellicio.body,
      email: SITE.contact.email,
      telephone: SITE.contact.whatsappPrimaryDisplay,
      sameAs: [SITE.contact.instagramUrl],
    }),
    []
  );

  const whatsAppCtaHref = buildWhatsAppLink(
    `Hello ${SITE.parentCompany}! I'd like to order ${SITE.brandName} Dry Roasted Cashews (10% off on MRP).`
  );

  return (
    <>
      <PageMeta
        title="Dellicio — The Golden Crunch | Premium Dry Roasted Cashews by Kairali Delights"
        description="Handpicked jumbo W240 dry roasted cashews by Kairali Delights. Zero added oil, zero artificial preservatives, accurately weighed packs, and 10% off on MRP."
        path="/"
        jsonLd={homeJsonLd}
      />

      {/* 1. HERO */}
      <Hero />

      {/* 2. TRUST STRIP + TRUTHFUL ANIMATED STATS */}
      <TrustStrip variant="strip" showStats />

      {/* 3. FEATURED PRODUCTS ("Our Golden Crunch") */}
      <section className="py-14 sm:py-20 relative">
        <FloatingAccents />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 sm:mb-10">
            <SectionHeading
              eyebrow="Handpicked W240 Collection"
              title="Our Golden Crunch"
              subtitle="Choose between our timeless Slightly Salty roast or bold Pepper Flavoured jumbo cashews—every pack enjoys 10% off on MRP."
            />

            {/* Flavour Filter Pills */}
            <div
              role="group"
              aria-label="Filter featured products by flavour"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {flavourFilters.map((flavour) => {
                const active = activeFlavour === flavour;
                return (
                  <button
                    key={flavour}
                    type="button"
                    onClick={() => setActiveFlavour(flavour)}
                    aria-pressed={active}
                    className={`min-h-[44px] px-5 rounded-full text-xs font-bold uppercase tracking-[0.08em] whitespace-nowrap transition-all border ${
                      active
                        ? flavour === 'Pepper'
                          ? 'bg-pepper text-white border-pepper shadow-sm'
                          : 'bg-brown text-cream border-brown shadow-sm'
                        : 'bg-white text-brown border-peach hover:border-amber'
                    }`}
                  >
                    {flavour}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full-width cards on mobile, 2-up on small tablets, 2 product cards + golden promo tile on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
            {visibleProducts.map((product, index) => (
              <div
                key={product.id}
                className={
                  visibleProducts.length === 1
                    ? 'sm:col-span-2 lg:col-span-7'
                    : 'sm:col-span-1 lg:col-span-4'
                }
              >
                <ProductCard
                  product={product}
                  reviews={reviews}
                  index={index}
                  onQuickView={(prod, pack) => setModalState({ product: prod, pack })}
                />
              </div>
            ))}

            {/* Bright Golden-Yellow Promo Tile ("10% off on MRP") inspired by Reference 2 */}
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.5, delay: 0.14 }}
              className={`${
                visibleProducts.length === 1
                  ? 'sm:col-span-2 lg:col-span-5'
                  : 'sm:col-span-2 lg:col-span-4'
              } relative rounded-[24px] bg-gold text-brown p-6 sm:p-8 shadow-card overflow-hidden flex flex-col justify-between min-h-[260px] sm:min-h-[340px]`}
            >
              {/* Soft decorative organic blobs inside promo tile */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/30"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -left-10 w-52 h-52 rounded-full bg-amber/35"
              />

              <div className="relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brown text-cream text-[11px] font-bold uppercase tracking-[0.08em]">
                  <Percent className="w-3.5 h-3.5 text-gold" strokeWidth={2} aria-hidden="true" />
                  Everyday Savings
                </span>

                <h3 className="font-display font-extrabold text-3xl sm:text-4xl text-brown mt-5 leading-[1.08]">
                  10% off
                  <span className="block text-brown/90">on MRP</span>
                </h3>

                <p className="mt-3 text-brown/85 text-sm sm:text-[15px] leading-relaxed max-w-xs">
                  Transparent pricing on every Slightly Salty and Pepper Flavoured pack—no coupon codes needed. Discount applies automatically in your cart.
                </p>
              </div>

              <div className="relative z-10 mt-6 pt-5 border-t border-brown/15 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-brown">
                  <span>Zero Oil</span>
                  <span aria-hidden="true">•</span>
                  <span>W240 Jumbo</span>
                </div>
                <Link
                  to="/shop"
                  className="min-h-[44px] px-5 rounded-full bg-brown hover:bg-brown-deep text-cream font-display font-bold text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
                >
                  <span>Shop All Packs</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. WHY DELLICIO */}
      <section className="py-16 sm:py-20 bg-white border-y border-peach/70 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="The Dellicio Standard"
            title={SITE.whyDellicio.heading}
            subtitle={SITE.whyDellicio.body}
            align="center"
            className="mb-12"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SITE.whyDellicio.cards.map((card, idx) => {
              const Icon = WHY_ICONS[card.icon] || Sparkles;
              return (
                <motion.div
                  key={card.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  className="rounded-[24px] bg-cream p-6 border border-peach/80 shadow-soft hover:shadow-card transition-shadow flex flex-col"
                >
                  <div className="w-12 h-12 rounded-2xl bg-gold/25 text-brown flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-amber-dark" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-brown">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink/80 leading-relaxed">
                    {card.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA BANNER */}
      <section className="py-12 sm:py-16 bg-cream px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="relative rounded-[28px] sm:rounded-[34px] bg-gradient-to-br from-gold via-[#F5C249] to-peach p-8 sm:p-12 lg:p-14 shadow-card overflow-hidden border border-gold/40">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-white/30"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-1/3 w-80 h-60 rounded-full bg-amber/20"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-7">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 text-eyebrow px-3.5 py-1.5 rounded-full bg-brown text-cream">
                  10% Off On MRP
                </span>
                <h2 className="font-display font-extrabold text-h1 text-brown mt-4">
                  Taste the golden crunch
                </h2>
                <p className="mt-3 text-base sm:text-lg text-brown/85 max-w-xl">
                  Handpicked jumbo W240 cashews, dry roasted with zero oil and zero artificial preservatives. Order online or directly via WhatsApp today.
                </p>
              </div>

              <div className="flex flex-col xs:flex-row flex-wrap items-stretch xs:items-center gap-2.5 sm:gap-3 shrink-0 w-full lg:w-auto">
                <Link
                  to="/shop"
                  className="min-h-[48px] sm:min-h-[50px] px-6 sm:px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 shadow-card transition-colors"
                >
                  <span>Shop Now</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
                </Link>
                <a
                  href={whatsAppCtaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] sm:min-h-[50px] px-6 sm:px-7 rounded-full bg-brown hover:bg-brown-deep text-cream font-display font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-gold" strokeWidth={1.75} aria-hidden="true" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      {modalState.product && (
        <Suspense fallback={null}>
          <ProductModal
            product={modalState.product}
            initialPack={modalState.pack}
            onClose={() => setModalState({ product: null, pack: null })}
          />
        </Suspense>
      )}
    </>
  );
}
