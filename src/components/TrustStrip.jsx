import { useEffect, useState, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { Flame, DropletOff, ShieldCheck, Award } from 'lucide-react';
import { SITE } from '../data/site';

const ICON_MAP = {
  Flame,
  DropletOff,
  ShieldCheck,
  Award,
};

/**
 * Smooth number count-up on scroll, respecting prefers-reduced-motion.
 */
export function CountUpNumber({ value, prefix = '', suffix = '', duration = 1100 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(prefersReducedMotion ? value : 0);

  useEffect(() => {
    if (!isInView) return;
    if (prefersReducedMotion || value === 0) {
      setDisplay(value);
      return;
    }

    let rafId;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, value, duration, prefersReducedMotion]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

/**
 * TrustStrip has two modes:
 * - variant="strip": Full 4-badge horizontal strip + truthful animated stats bar (Home)
 * - variant="compact": Compact inline trust badges positioned near Add to Cart CTAs
 */
export function TrustStrip({ variant = 'strip', showStats = false, className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  if (variant === 'compact') {
    return (
      <div
        className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[12px] font-medium text-brown/85 ${className}`}
        aria-label="Product quality guarantees"
      >
        {SITE.trustBadges.map((badge) => {
          const Icon = ICON_MAP[badge.icon] || ShieldCheck;
          return (
            <span key={badge.id} className="inline-flex items-center gap-1">
              <Icon className="w-3.5 h-3.5 text-leaf shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{badge.short}</span>
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <section
      aria-label="Dellicio quality promises"
      className={`relative py-8 sm:py-10 ${className}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-[24px] shadow-soft border border-peach/80 p-5 sm:p-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {SITE.trustBadges.map((badge, index) => {
              const Icon = ICON_MAP[badge.icon] || ShieldCheck;
              return (
                <motion.div
                  key={badge.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: index * 0.07 }}
                  className="flex items-start gap-3 sm:gap-3.5"
                >
                  <div className="w-11 h-11 rounded-2xl bg-peach/70 text-brown flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-amber-dark" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-sm sm:text-[15px] text-brown leading-snug">
                      {badge.label}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-ink/70 mt-0.5 leading-snug hidden sm:block">
                      {badge.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {showStats && (
            <div className="mt-6 pt-6 border-t border-peach grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {SITE.truthfulStats.map((stat) => (
                <div key={stat.id} className="text-center md:text-left">
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-brown tracking-tight">
                    <CountUpNumber
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                    />
                  </div>
                  <div className="text-xs sm:text-[13px] font-semibold text-amber-dark uppercase tracking-[0.06em] mt-0.5">
                    {stat.label}
                  </div>
                  <div className="text-xs text-ink/65 mt-0.5">{stat.detail}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default TrustStrip;
