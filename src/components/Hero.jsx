import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Flame, Award } from 'lucide-react';
import { SITE } from '../data/site';
import { PRODUCTS as FALLBACK_PRODUCTS } from '../data/products';
import { useStore } from '../context/StoreContext';
import { Blob } from './Blob';
import { FloatingAccents } from './FloatingAccents';

/**
 * Reference-inspired playful, sunlit split hero:
 * - Rich 3D metallic "golden" display word focal highlight paired with solid "Dellicio" & "crunch"
 * - Floating product pack overlapping warm marigold/amber organic blobs
 * - Flavour switcher pill to preview Slightly Salty & Pepper pouches
 */
export function Hero() {
  const { products } = useStore();
  const displayProducts = products.length > 0 ? products : FALLBACK_PRODUCTS;
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  const safeIndex = activeIndex < displayProducts.length ? activeIndex : 0;
  const heroProduct = displayProducts[safeIndex] || displayProducts[0];
  const chipIcons = [Flame, ShieldCheck, Award];

  return (
    <section className="pt-4 sm:pt-6 pb-6 sm:pb-10 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="relative rounded-[28px] sm:rounded-[36px] hero-warm-mesh border border-peach/80 shadow-card overflow-hidden">
          {/* Playful layered organic backdrop shapes inspired by Reference 1 */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -top-24 -right-20 w-[340px] sm:w-[520px] h-[340px] sm:h-[520px] rounded-full bg-gold/35 blur-[2px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-28 right-[8%] w-[360px] sm:w-[480px] h-[220px] sm:h-[270px] rounded-[50%] bg-amber/20 rotate-[-8deg]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-16 -left-14 w-44 h-44 rounded-full bg-brown/10"
          />

          <FloatingAccents variant="hero" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center px-4 sm:px-9 lg:px-12 py-6 sm:py-12 lg:py-14">
            {/* LEFT COLUMN: Editorial Headline, Copy, CTAs, Trust Chips & Buy Card */}
            <div className="lg:col-span-7 relative">
              {/* Soft white sun-disc behind headline (Reference 1 nod) */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute -top-8 -left-8 w-56 h-56 rounded-full bg-white/85 pointer-events-none"
              />

              <div className="relative">
                <span className="inline-flex items-center gap-2 text-eyebrow px-3.5 py-1.5 rounded-full bg-white text-brown shadow-sm border border-peach">
                  <span className="w-2 h-2 rounded-full bg-amber" aria-hidden="true" />
                  {SITE.hero.eyebrow}
                </span>

                <h1 className="mt-5 font-display font-extrabold text-hero text-brown">
                  <span className="block">{SITE.brandName}</span>
                  <span className="block mt-1">
                    the{' '}
                    <span className="text-gold-3d">
                      <span className="text-gold-3d-depth" aria-hidden="true">
                        golden
                      </span>
                      <span className="text-gold-3d-face">golden</span>
                    </span>{' '}
                    <span className="text-amber-dark">crunch</span>
                  </span>
                </h1>

                <p className="mt-4 sm:mt-5 text-base sm:text-[17px] text-ink/85 max-w-xl leading-relaxed">
                  {SITE.hero.subheadline}
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="mt-5 sm:mt-6 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                  <Link
                    to="/shop"
                    className="min-h-[46px] sm:min-h-[48px] px-4 sm:px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm sm:text-[15px] inline-flex items-center justify-center gap-1.5 sm:gap-2 shadow-card transition-all hover:-translate-y-0.5 whitespace-nowrap"
                  >
                    <span>Shop Now</span>
                    <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                  </Link>
                  <Link
                    to="/about"
                    className="min-h-[46px] sm:min-h-[48px] px-4 sm:px-7 rounded-full bg-white/90 hover:bg-brown hover:text-cream text-brown border-2 border-brown font-display font-bold text-sm sm:text-[15px] inline-flex items-center justify-center transition-colors whitespace-nowrap"
                  >
                    Our Story
                  </Link>
                </div>

                {/* 3 Mini Trust Chips */}
                <div className="mt-4 sm:mt-5 flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {SITE.hero.chips.map((chip, idx) => {
                    const Icon = chipIcons[idx] || ShieldCheck;
                    return (
                      <span
                        key={chip}
                        className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/90 border border-peach text-[11px] sm:text-xs font-semibold text-brown shadow-sm"
                      >
                        <Icon className="w-3.5 h-3.5 text-leaf shrink-0" strokeWidth={1.75} aria-hidden="true" />
                        {chip}
                      </span>
                    );
                  })}
                </div>

                {/* Subtle flavour switcher pill */}
                <div className="mt-5 sm:mt-6">
                  <div
                    role="group"
                    aria-label="Preview flavour in hero"
                    className="inline-flex flex-wrap max-w-full items-center gap-1.5 bg-white/85 backdrop-blur-sm p-1.5 rounded-2xl sm:rounded-full border border-peach shadow-sm"
                  >
                    {displayProducts.map((prod, idx) => {
                      const active = idx === safeIndex;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          aria-pressed={active}
                          className={`min-h-[38px] px-3.5 sm:px-4 rounded-full text-xs font-bold transition-all ${
                            active
                              ? prod.flavour === 'Pepper'
                                ? 'bg-pepper text-white shadow-sm'
                                : 'bg-gold text-brown shadow-sm'
                              : 'text-brown/75 hover:text-brown'
                          }`}
                        >
                          {prod.flavour}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: Floating Product Pack Overlapping Amber/Marigold Blob */}
            <div className="lg:col-span-5 relative flex items-center justify-center min-h-[275px] sm:min-h-[430px] lg:min-h-[460px]">
              {/* Organic blob layered behind the pack */}
              <Blob
                variant={heroProduct.flavour === 'Pepper' ? 'pepper' : 'marigold'}
                animate
                className="w-[235px] h-[235px] sm:w-[370px] sm:h-[370px] lg:w-[410px] lg:h-[410px] opacity-90"
              />

              {/* Crisp hand-drawn cashew halo ring */}
              <svg
                aria-hidden="true"
                viewBox="0 0 400 400"
                className="pointer-events-none absolute w-[265px] h-[265px] sm:w-[390px] sm:h-[390px] opacity-40"
                fill="none"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="176"
                  stroke="#4A2A14"
                  strokeWidth="1.5"
                  strokeDasharray="6 10"
                />
              </svg>

              {/* Gently floating product pack (initial={false} paints LCP pack at opacity:1 on frame 0) */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={heroProduct.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14, scale: 0.96 }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1, y: 0, scale: 1 }
                      : {
                          opacity: 1,
                          scale: 1,
                          y: [0, -10, 0],
                        }
                  }
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.2 }
                      : {
                          opacity: { duration: 0.3 },
                          scale: { duration: 0.3 },
                          y: { duration: 4.8, repeat: Infinity, ease: 'easeInOut' },
                        }
                  }
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <img
                    src={heroProduct.images[0].src}
                    alt={heroProduct.images[0].alt}
                    width="420"
                    height="624"
                    fetchPriority="high"
                    decoding="sync"
                    className="w-[140px] xs:w-[155px] sm:w-[215px] lg:w-[240px] max-h-[225px] sm:max-h-[355px] lg:max-h-[395px] h-auto object-contain drop-shadow-[0_26px_30px_rgba(74,42,20,0.28)] select-none"
                  />
                </motion.div>
              </AnimatePresence>

              {/* Floating 5% OFF circular sticker */}
              <div className="absolute top-1 right-1 sm:top-4 sm:right-6 bg-white rounded-full w-[68px] h-[68px] sm:w-[88px] sm:h-[88px] shadow-card border-2 border-gold flex flex-col items-center justify-center text-center rotate-6">
                <span className="font-display font-extrabold text-base sm:text-xl text-amber-dark leading-none">
                  {SITE.discountPercent}%
                </span>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.08em] text-brown mt-0.5">
                  Off MRP
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
