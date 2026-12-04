import { useRef } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

/**
 * Reusable scroll-reveal helper built on Framer Motion's useInView.
 * Automatically respects prefers-reduced-motion.
 */
export function useScrollReveal(options = {}) {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const isInView = useInView(ref, {
    once: true,
    margin: options.margin ?? '-64px',
    amount: options.amount ?? 0.12,
  });

  const motionProps = prefersReducedMotion
    ? {
        initial: { opacity: 1, y: 0 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, y: options.y ?? 26 },
        animate: isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: options.y ?? 26 },
        transition: {
          duration: options.duration ?? 0.55,
          delay: options.delay ?? 0,
          ease: [0.22, 1, 0.36, 1],
        },
      };

  return { ref, isInView, prefersReducedMotion, motionProps };
}

export default useScrollReveal;
