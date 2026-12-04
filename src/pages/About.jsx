import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Target,
  Compass,
  SearchCheck,
  Flame,
  Sparkles,
  Scale,
  PackageCheck,
  Leaf,
  Sun,
  ArrowRight,
} from 'lucide-react';
import { SITE } from '../data/site';
import { PageMeta } from '../components/PageMeta';
import { SectionHeading } from '../components/SectionHeading';
import { CountUpNumber } from '../components/TrustStrip';
import { Blob } from '../components/Blob';
import { FloatingAccents } from '../components/FloatingAccents';

const PROCESS_ICONS = {
  SearchCheck,
  Flame,
  Sparkles,
  Scale,
  PackageCheck,
};

const VALUE_ICONS = {
  Leaf,
  Scale,
  Sun,
};

export default function About() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <PageMeta
        title="About Dellicio — Our Story | Kairali Delights"
        description="Discover how Kairali Delights created Dellicio Dry Roasted Cashews so great taste and good health go hand in hand—zero added oil, zero artificial preservatives, handpicked W240 grade."
        path="/about"
      />

      {/* 1. ABOUT HERO */}
      <section className="pt-8 sm:pt-12 pb-14 sm:pb-20 bg-cream relative overflow-hidden">
        <FloatingAccents />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 text-eyebrow px-3.5 py-1.5 rounded-full bg-peach text-brown">
                About {SITE.brandName} • {SITE.parentCompany}
              </span>
              <h1 className="font-display font-extrabold text-h1 text-brown mt-4">
                {SITE.story.aboutHeroHeading}
              </h1>
              <p className="mt-5 text-base sm:text-[17px] text-ink/85 leading-relaxed">
                {SITE.story.fullCopy}
              </p>
              <div className="mt-6 sm:mt-7 flex flex-col xs:flex-row flex-wrap gap-2.5 sm:gap-3">
                <Link
                  to="/shop"
                  className="w-full xs:w-auto min-h-[48px] px-6 sm:px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-card transition-colors"
                >
                  <span>Explore Our Flavours</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="w-full xs:w-auto min-h-[48px] px-6 sm:px-7 rounded-full border-2 border-brown text-brown hover:bg-brown hover:text-cream font-display font-bold text-sm inline-flex items-center justify-center transition-colors"
                >
                  Get in Touch
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 relative flex justify-center">
              <Blob
                variant="marigold"
                className="absolute -top-6 -right-4 w-72 h-72 opacity-40"
              />
              <div className="relative rounded-[28px] overflow-hidden shadow-card border-4 border-white w-full">
                <img
                  src={SITE.story.image}
                  alt={SITE.story.imageAlt}
                  width="1200"
                  height="896"
                  className="w-full h-auto aspect-[4/3] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MISSION & VISION CARDS */}
      <section className="py-14 sm:py-20 bg-white border-y border-peach/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Mission Card */}
            <motion.article
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45 }}
              className="rounded-[24px] bg-cream p-7 sm:p-9 border border-peach shadow-soft"
            >
              <div className="w-12 h-12 rounded-2xl bg-gold/30 text-brown flex items-center justify-center mb-5">
                <Target className="w-6 h-6 text-amber-dark" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <span className="text-eyebrow text-amber-dark">Our Mission</span>
              <h2 className="font-display font-bold text-2xl text-brown mt-1.5">
                Pure, Oil-Free Everyday Snacking
              </h2>
              <p className="mt-3 text-base text-ink/85 leading-relaxed">
                {SITE.story.mission}
              </p>
            </motion.article>

            {/* Vision Card */}
            <motion.article
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="rounded-[24px] bg-peach/50 p-7 sm:p-9 border border-peach shadow-soft"
            >
              <div className="w-12 h-12 rounded-2xl bg-white text-brown flex items-center justify-center mb-5 shadow-sm">
                <Compass className="w-6 h-6 text-brown" strokeWidth={1.6} aria-hidden="true" />
              </div>
              <span className="text-eyebrow text-brown/75">Our Vision</span>
              <h2 className="font-display font-bold text-2xl text-brown mt-1.5">
                Trust in Every Handful
              </h2>
              <p className="mt-3 text-base text-ink/85 leading-relaxed">
                {SITE.story.vision}
              </p>
            </motion.article>
          </div>
        </div>
      </section>

      {/* 3. PROCESS TIMELINE */}
      <section className="py-16 sm:py-20 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="From Kernel to Crunch"
            title="How Every Dellicio Pack Is Crafted"
            subtitle="Five focused steps—zero shortcuts, zero added oil, and careful weight calibration before sealing fresh."
            align="center"
            className="mb-12"
          />

          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {SITE.processSteps.map((item, idx) => {
              const Icon = PROCESS_ICONS[item.icon] || Flame;
              return (
                <motion.li
                  key={item.step}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.45, delay: idx * 0.07 }}
                  className="relative bg-white rounded-[24px] p-6 border border-peach shadow-soft flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="w-11 h-11 rounded-2xl bg-peach/70 text-amber-dark flex items-center justify-center">
                      <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="font-display font-extrabold text-2xl text-gold">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-[17px] text-brown leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-ink/75 leading-relaxed">
                    {item.description}
                  </p>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* 4. TRUTHFUL STATS ROW & VALUES ROW */}
      <section className="py-16 sm:py-20 bg-white border-t border-peach/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {/* Truthful Stats */}
          <div className="rounded-[28px] bg-brown text-cream p-7 sm:p-10 shadow-card">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {SITE.truthfulStats.map((stat) => (
                <div key={stat.id} className="text-center lg:text-left">
                  <div className="font-display font-extrabold text-3xl sm:text-4xl text-gold">
                    <CountUpNumber
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                    />
                  </div>
                  <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-cream mt-1.5">
                    {stat.label}
                  </div>
                  <div className="text-xs text-cream/70 mt-0.5">{stat.detail}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Values Row */}
          <div>
            <SectionHeading
              eyebrow="What Guides Us"
              title="Our Everyday Values"
              align="center"
              className="mb-10"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SITE.values.map((val, idx) => {
                const Icon = VALUE_ICONS[val.icon] || Leaf;
                return (
                  <motion.div
                    key={val.title}
                    initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    className="rounded-[24px] bg-cream p-6 border border-peach shadow-soft"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-leaf-light text-leaf flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-brown">
                      {val.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink/80 leading-relaxed">
                      {val.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* CTA to Shop */}
          <div className="rounded-[28px] bg-gradient-to-r from-gold/80 via-gold to-peach p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 border border-gold/40">
            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brown">
                Ready to experience &ldquo;the golden crunch&rdquo;?
              </h2>
              <p className="text-brown/85 mt-1.5 text-sm sm:text-base">
                Try Slightly Salty and Pepper Flavoured W240 cashews with 10% off on MRP.
              </p>
            </div>
            <Link
              to="/shop"
              className="w-full md:w-auto min-h-[48px] px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 shadow-card shrink-0 transition-colors"
            >
              <span>Shop Dellicio Now</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.8} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
