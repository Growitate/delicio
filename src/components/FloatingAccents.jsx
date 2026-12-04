import { motion, useReducedMotion } from 'framer-motion';

/**
 * Hand-drawn style cashew and leaf SVG accents floating gently at section edges.
 * Automatically pauses motion when prefers-reduced-motion is enabled.
 */
export function CashewSvg({ className = 'w-12 h-12', stroke = '#4A2A14', fill = '#F2B632' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M42.5 12C32.2 11.4 21.3 18.2 17.5 29.4C14 39.7 18.5 50.1 27.8 52.8C34.2 54.6 40.7 51.5 43.1 46.2C44.9 42.2 42.8 37.9 39.2 36.4C35.8 35 33.3 32.3 34.3 28.2C35.2 24.4 39.6 23.3 43.5 22.6C47.7 21.8 50 18.5 49 15.3C48.1 12.8 45.5 12.2 42.5 12Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 27.5C23.1 33.3 24.3 40.3 28.9 44.5"
        stroke={stroke}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeOpacity="0.6"
      />
    </svg>
  );
}

export function LeafSvg({ className = 'w-10 h-10', fill = '#3E9E2A', stroke = '#4A2A14' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M52 12C33 13 18 24 14 44C13.4 46.8 13.8 49.5 14.5 51.5C16.5 52.2 19.2 52.6 22 52C42 48 53 33 52 12Z"
        fill={fill}
        fillOpacity="0.22"
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 51.5C24 41 35 30 51 13"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M27 38L23 30M36 29L33 22M31 35L39 36"
        stroke={stroke}
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function FloatingAccents({ variant = 'default', className = '' }) {
  const prefersReducedMotion = useReducedMotion();

  const drift = (yOffset, rotateOffset, duration, delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          animate: {
            y: [0, yOffset, 0],
            rotate: [0, rotateOffset, 0],
          },
          transition: {
            duration,
            delay,
            repeat: Infinity,
            ease: 'easeInOut',
          },
        };

  if (variant === 'hero') {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
      >
        <motion.div
          className="absolute top-6 right-[14%] sm:right-[10%] opacity-90"
          {...drift(-10, 8, 6.5, 0)}
        >
          <CashewSvg className="w-10 h-10 sm:w-12 sm:h-12" fill="#F2B632" stroke="#4A2A14" />
        </motion.div>
        <motion.div
          className="hidden sm:block absolute bottom-10 right-[6%] opacity-85"
          {...drift(11, -10, 7.2, 0.8)}
        >
          <LeafSvg className="w-12 h-12" fill="#3E9E2A" stroke="#4A2A14" />
        </motion.div>
        <motion.div
          className="hidden md:block absolute top-[52%] left-[44%] opacity-70"
          {...drift(-8, -7, 8, 1.2)}
        >
          <CashewSvg className="w-8 h-8 -rotate-45" fill="#FCE8CF" stroke="#4A2A14" />
        </motion.div>
        <motion.div
          className="hidden lg:block absolute top-14 left-6 opacity-60"
          {...drift(8, 6, 7.5, 0.4)}
        >
          <LeafSvg className="w-9 h-9 -rotate-12" fill="#3E9E2A" stroke="#4A2A14" />
        </motion.div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
    >
      <motion.div
        className="hidden md:block absolute -top-2 right-8 opacity-65"
        {...drift(-9, 7, 7, 0.3)}
      >
        <LeafSvg className="w-11 h-11 rotate-12" fill="#3E9E2A" stroke="#4A2A14" />
      </motion.div>
      <motion.div
        className="hidden md:block absolute bottom-6 left-6 opacity-55"
        {...drift(9, -8, 8.2, 0.9)}
      >
        <CashewSvg className="w-10 h-10 -rotate-12" fill="#F2B632" stroke="#4A2A14" />
      </motion.div>
    </div>
  );
}

export default FloatingAccents;
