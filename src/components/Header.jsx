import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X, Search, ShoppingBag, ArrowRight } from 'lucide-react';
import { SITE } from '../data/site';
import { useCart } from '../context/CartContext';
import dellicioLogo from '../assets/dellicio-logo.webp';

/**
 * Brand logo lockup using the official Dellicio wordmark graphic.
 */
export function BrandLogo({ dark = false }) {
  return (
    <span className="inline-flex flex-col items-start leading-none group">
      <span
        className={
          dark
            ? 'inline-flex items-center rounded-xl bg-cream px-3.5 py-2 shadow-sm transition-transform group-hover:scale-[1.01]'
            : 'inline-flex items-center'
        }
      >
        <img
          src={dellicioLogo}
          alt={SITE.brandName}
          width="440"
          height="54"
          fetchPriority={dark ? 'auto' : 'high'}
          decoding="async"
          className={
            dark
              ? 'h-[18px] sm:h-[21px] w-auto object-contain block'
              : 'h-[17px] sm:h-[20px] lg:h-[22px] w-auto object-contain block'
          }
        />
      </span>
      <span
        className={`text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] ${
          dark ? 'mt-2 text-gold/90' : 'mt-1 text-brown/70'
        }`}
      >
        by {SITE.parentCompany}
      </span>
    </span>
  );
}

/**
 * Sticky Announcement Bar + Glassmorphic Navigation Header.
 * Includes live cart badge bump animation, quick search overlay, and full-height mobile drawer.
 */
export function Header() {
  const { itemCount, openCart, cartBumpCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchTerm.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop');
  };

  return (
    <>
      {/* Main sticky header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/90 backdrop-blur-md shadow-soft border-b border-peach/80'
            : 'bg-white/95 border-b border-peach/40'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
          <div className="h-[64px] sm:h-[78px] flex items-center justify-between gap-2 sm:gap-4">
            {/* Logo left */}
            <Link
              to="/"
              aria-label="Dellicio Home"
              className="min-h-[44px] flex items-center shrink-0"
            >
              <BrandLogo />
            </Link>

            {/* Center navigation (desktop) */}
            <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1 lg:gap-2">
              {SITE.navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `min-h-[44px] px-4 inline-flex items-center rounded-full text-[12.5px] font-bold uppercase tracking-[0.08em] transition-colors ${
                      isActive
                        ? 'bg-peach text-brown'
                        : 'text-brown/80 hover:text-brown hover:bg-cream'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Right utility actions */}
            <div className="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
              {/* Search button */}
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label="Search Dellicio products"
                aria-expanded={searchOpen}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-brown hover:bg-peach/60 transition-colors"
              >
                <Search className="w-5 h-5" strokeWidth={1.5} />
              </button>

              {/* Cart button with animated count badge */}
              <motion.button
                key={cartBumpCount}
                type="button"
                onClick={openCart}
                aria-label={`Open shopping cart (${itemCount} ${itemCount === 1 ? 'item' : 'items'})`}
                initial={cartBumpCount > 0 && !prefersReducedMotion ? { scale: 1 } : false}
                animate={
                  cartBumpCount > 0 && !prefersReducedMotion
                    ? { scale: [1, 1.2, 0.94, 1.05, 1] }
                    : undefined
                }
                transition={{ duration: 0.42 }}
                className="relative w-11 h-11 rounded-full inline-flex items-center justify-center text-brown hover:bg-peach/60 transition-colors"
              >
                <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
                {itemCount > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-amber text-white text-[11px] font-bold flex items-center justify-center shadow-sm"
                  >
                    {itemCount}
                  </span>
                )}
              </motion.button>

              {/* Primary Shop Now CTA (tablet/desktop) */}
              <Link
                to="/shop"
                className="hidden sm:inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm shadow-sm transition-colors"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>

              {/* Mobile hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
                className="md:hidden w-11 h-11 rounded-full inline-flex items-center justify-center text-brown hover:bg-peach/60 transition-colors"
              >
                <Menu className="w-6 h-6" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Quick Search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-peach bg-cream/95"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="max-w-3xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3.5 flex items-center gap-2 sm:gap-2.5"
              >
                <Search className="hidden xs:block w-5 h-5 text-brown/60 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search flavours (Salty, Pepper, W240)..."
                  aria-label="Search flavours"
                  className="w-full min-w-0 min-h-[44px] px-3.5 rounded-input bg-white border border-peach text-ink placeholder:text-ink/50 text-sm focus:border-amber focus:outline-none"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-4 sm:px-5 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm shrink-0 transition-colors"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full inline-flex items-center justify-center text-brown hover:bg-peach/70 shrink-0"
                >
                  <X className="w-5 h-5" strokeWidth={1.5} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile full-height slide-in menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-brown/45 backdrop-blur-sm"
            />
            <motion.aside
              initial={prefersReducedMotion ? { x: 0 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="absolute top-0 right-0 bottom-0 h-[100dvh] w-[min(86vw,340px)] bg-cream shadow-float flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-peach bg-white shrink-0">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-11 h-11 rounded-full inline-flex items-center justify-center text-brown hover:bg-peach/70"
                >
                  <X className="w-6 h-6" strokeWidth={1.5} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 pb-safe-lg flex flex-col justify-between gap-6">
                <nav aria-label="Mobile menu links" className="space-y-2">
                  {SITE.navLinks.map((link) => (
                    <NavLink
                      key={link.to}
                      to={link.to}
                      end={link.to === '/'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `min-h-[50px] px-4 rounded-2xl flex items-center justify-between font-display font-bold text-base uppercase tracking-[0.06em] transition-colors ${
                          isActive
                            ? 'bg-peach text-brown'
                            : 'text-brown/85 hover:bg-white'
                        }`
                      }
                    >
                      <span>{link.label}</span>
                      <ArrowRight className="w-4 h-4 opacity-60" strokeWidth={1.5} aria-hidden="true" />
                    </NavLink>
                  ))}
                </nav>

                <div className="space-y-4">
                  <div className="rounded-[20px] bg-gold/25 border border-gold/40 p-4">
                    <p className="text-eyebrow text-brown">Everyday Offer</p>
                    <p className="font-display font-bold text-brown text-lg mt-1">
                      {SITE.discountPercent}% off on MRP
                    </p>
                    <p className="text-xs text-ink/75 mt-1">
                      Dry roasted W240 cashews. Zero oil. Zero preservatives.
                    </p>
                  </div>

                  <Link
                    to="/shop"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full min-h-[48px] rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
                  >
                    <span>Shop Dellicio Now</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>

                  <div className="pt-2 border-t border-peach text-xs text-brown/75 space-y-1">
                    <p className="font-semibold text-brown">{SITE.parentCompany}</p>
                    <p>{SITE.contact.email}</p>
                    <p>Call / WhatsApp: {SITE.contact.phoneDisplay}</p>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Header;
