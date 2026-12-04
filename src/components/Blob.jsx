import { motion, useReducedMotion } from 'framer-motion';

/**
 * Organic rounded blob shapes positioned behind product packs and editorial photos.
 * Keeps visual rhythm light, warm, and handcrafted.
 */
export function Blob({
  variant = 'marigold',
  className = '',
  animate = false,
  color,
  secondaryColor,
}) {
  const prefersReducedMotion = useReducedMotion();

  const palettes = {
    marigold: { primary: '#F2B632', secondary: '#E8871E' },
    peach: { primary: '#FCE8CF', secondary: '#F2B632' },
    amber: { primary: '#E8871E', secondary: '#F2B632' },
    pepper: { primary: '#2B2B2B', secondary: '#C0392B' },
    cream: { primary: '#FFFFFF', secondary: '#FCE8CF' },
  };

  const chosen = palettes[variant] || palettes.marigold;
  const fillPrimary = color || chosen.primary;
  const fillSecondary = secondaryColor || chosen.secondary;

  const shouldAnimate = animate && !prefersReducedMotion;

  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      animate={
        shouldAnimate
          ? {
              scale: [1, 1.03, 0.985, 1],
              rotate: [0, 1.5, -1.5, 0],
            }
          : undefined
      }
      transition={
        shouldAnimate
          ? { duration: 11, repeat: Infinity, ease: 'easeInOut' }
          : undefined
      }
    >
      <svg viewBox="0 0 420 420" fill="none" className="w-full h-full">
        <path
          d="M342.4 76.9C386.6 121.3 410.2 188.6 396.2 250.3C382.1 311.9 330.5 367.8 267.9 388.4C205.3 409 131.7 394.3 79.8 352.6C27.9 310.9 -2.3 242.1 10.7 177.2C23.8 112.4 80.1 51.5 147.8 30.8C215.5 10.1 298.2 32.5 342.4 76.9Z"
          fill={fillPrimary}
        />
        <path
          d="M312 104C344 140 356 196 338 242C320 288 272 324 224 332C176 340 128 320 100 280C72 240 64 180 90 132C116 84 176 48 232 54C268 58 292 81 312 104Z"
          fill={fillSecondary}
          fillOpacity="0.18"
        />
      </svg>
    </motion.div>
  );
}

export default Blob;
