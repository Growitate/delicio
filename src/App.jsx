import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import { CartProvider, useCart } from './context/CartContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { ADMIN_BASE_PATH } from './config/adminConfig';
import Home from './pages/Home';

// Eagerly bundle Home for instant zero-waterfall initial paint; lazy-load drawer, secondary & admin routes
const loadCartDrawer = () =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }));
const CartDrawer = lazy(loadCartDrawer);
const Shop = lazy(() => import('./pages/Shop'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const Legal = lazy(() => import('./pages/Legal'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

function PageFallback() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-cream px-4">
      <div className="flex flex-col items-center gap-3">
        <div className="w-11 h-11 rounded-full border-4 border-peach border-t-amber animate-spin" />
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-brown/70">
          Loading Dellicio...
        </p>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <section className="min-h-[60vh] flex items-center justify-center px-4 py-20 bg-cream text-center">
      <div className="max-w-md bg-white rounded-[28px] p-8 border border-peach shadow-card">
        <span className="text-eyebrow text-amber-dark">404</span>
        <h1 className="font-display font-extrabold text-3xl text-brown mt-2">
          Page not found
        </h1>
        <p className="text-sm text-ink/75 mt-2">
          The page you are looking for isn&apos;t here—let&apos;s bring you back to our golden roasted cashews.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="min-h-[46px] px-6 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center"
          >
            Back Home
          </Link>
          <Link
            to="/shop"
            className="min-h-[46px] px-6 rounded-full border-2 border-brown text-brown hover:bg-brown hover:text-cream font-display font-bold text-sm inline-flex items-center"
          >
            Visit Shop
          </Link>
        </div>
      </div>
    </section>
  );
}

function DeferredCartDrawer() {
  const { isCartOpen } = useCart();
  const [shouldMount, setShouldMount] = useState(isCartOpen);

  useEffect(() => {
    if (isCartOpen) {
      setShouldMount(true);
    }
  }, [isCartOpen]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadCartDrawer().catch(() => {});
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!shouldMount) return null;
  return (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  );
}

function AppShell() {
  const { pathname } = useLocation();
  const isShopRoute = pathname.startsWith('/shop');
  const isAdminRoute =
    pathname === ADMIN_BASE_PATH || pathname.startsWith(`${ADMIN_BASE_PATH}/`);

  if (isAdminRoute) {
    return (
      <Suspense fallback={<PageFallback />}>
        <ScrollToTop />
        <Routes>
          <Route path={ADMIN_BASE_PATH} element={<AdminPanel />} />
          <Route path={`${ADMIN_BASE_PATH}/*`} element={<AdminPanel />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-cream text-ink">
      <ScrollToTop />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-brown focus:text-cream focus:font-bold focus:text-sm"
      >
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="flex-1">
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/shop/:slug" element={<Shop />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Legal type="privacy" />} />
            <Route path="/terms" element={<Legal type="terms" />} />
            <Route path="/disclaimer" element={<Legal type="disclaimer" />} />
            <Route path="/refund" element={<Legal type="refund" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <div className={isShopRoute ? 'pb-20 md:pb-0' : ''}>
        <Footer />
      </div>
      <DeferredCartDrawer />
      <WhatsAppButton offsetForStickyBar={isShopRoute} />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider>
        <CartProvider>
          <BrowserRouter>
            <AppShell />
          </BrowserRouter>
        </CartProvider>
      </StoreProvider>
    </MotionConfig>
  );
}
