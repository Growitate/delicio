import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';

/**
 * Consistent section header with eyebrow pill, display heading, and optional subtitle.
 */
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  dark = false,
  className = '',
}) {
  const { ref, motionProps } = useScrollReveal();
  const isCentered = align === 'center';

  return (
    <motion.div
      ref={ref}
      {...motionProps}
      className={`${isCentered ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} ${className}`}
    >
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 text-eyebrow px-3.5 py-1.5 rounded-full mb-3.5 ${
            dark
              ? 'bg-gold/15 text-gold'
              : 'bg-peach/80 text-brown'
          }`}
        >
          <span
            aria-hidden="true"
            className={`w-1.5 h-1.5 rounded-full ${dark ? 'bg-gold' : 'bg-amber'}`}
          />
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-display font-bold text-h2 ${
          dark ? 'text-cream' : 'text-brown'
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-3.5 text-base sm:text-[17px] leading-relaxed ${
            dark ? 'text-cream/85' : 'text-ink/80'
          }`}
        >
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}

export default SectionHeading;
