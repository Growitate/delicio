import { MessageCircle } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { SITE, buildWhatsAppLink } from '../data/site';

/**
 * Floating WhatsApp ordering button anchored bottom-right on every page.
 * Automatically lifts above any mobile sticky bottom CTA bar when `offsetForStickyBar` is true.
 */
export function WhatsAppButton({ offsetForStickyBar = false }) {
  const prefersReducedMotion = useReducedMotion();
  const href = buildWhatsAppLink(
    `Hello ${SITE.parentCompany}! I'd like to know more about ${SITE.brandName} Dry Roasted Cashews.`
  );

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat or order on WhatsApp (${SITE.contact.whatsappPrimaryDisplay})`}
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, delay: 0.3 }}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
      className={`fixed right-3.5 sm:right-6 z-40 inline-flex items-center gap-2 sm:gap-2.5 min-h-[44px] sm:min-h-[48px] px-3.5 sm:px-5 rounded-full bg-leaf text-white font-display font-semibold text-xs sm:text-sm shadow-float hover:bg-[#338722] transition-colors ${
        offsetForStickyBar
          ? 'bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-6'
          : 'bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6'
      }`}
    >
      <MessageCircle className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="hidden sm:inline">Order on WhatsApp</span>
      <span className="sm:hidden">WhatsApp</span>
    </motion.a>
  );
}

export default WhatsAppButton;
