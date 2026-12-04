import { useState, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, Percent, ShoppingBag } from 'lucide-react';
import {
  getDefaultPack,
  formatINR,
  isProductInStock,
} from '../data/products';
import { SITE } from '../data/site';
import { PageMeta } from '../components/PageMeta';
import { ProductCard } from '../components/ProductCard';
import { ProductModal } from '../components/ProductModal';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useLocalStorage } from '../hooks/useLocalStorage';

export default function Shop() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [reviews] = useLocalStorage('dellicio_reviews_v1', []);
  const { addItem } = useCart();
  const { products, getProductBySlug } = useStore();

  const [selectedInitialPack, setSelectedInitialPack] = useState(null);

  // Deep link support for /shop/:slug
  const activeProduct = useMemo(
    () => (slug ? getProductBySlug(slug) : null),
    [slug, getProductBySlug]
  );

  const handleOpenProduct = (product, pack = null) => {
    setSelectedInitialPack(pack);
    navigate(`/shop/${product.slug}`);
  };

  const handleCloseProduct = () => {
    setSelectedInitialPack(null);
    navigate('/shop');
  };

  // Product JSON-LD for Shop page or focused Product detail deep link
  const shopJsonLd = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    if (activeProduct) {
      const def = getDefaultPack(activeProduct);
      return {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: activeProduct.name,
        description: activeProduct.description,
        brand: {
          '@type': 'Brand',
          name: SITE.brandName,
        },
        offers: activeProduct.packs.map((pack) => ({
          '@type': 'Offer',
          name: pack.weight ? `${activeProduct.name} - ${pack.weight}` : activeProduct.name,
          priceCurrency: 'INR',
          price: pack.offerPrice,
          availability: isProductInStock(activeProduct)
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          url: `${origin}/shop/${activeProduct.slug}`,
        })),
        sku: def.id,
      };
    }

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Dellicio Dry Roasted Cashews Shop',
      itemListElement: products.map((product, index) => {
        const def = getDefaultPack(product);
        return {
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Product',
            name: product.name,
            description: product.description,
            brand: { '@type': 'Brand', name: SITE.brandName },
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              price: def.offerPrice,
              availability: isProductInStock(product)
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock',
              url: `${origin}/shop/${product.slug}`,
            },
          },
        };
      }),
    };
  }, [activeProduct, products]);

  const primaryQuickProduct =
    products.find((p) => isProductInStock(p)) || products[0] || null;
  const primaryQuickPack = primaryQuickProduct ? getDefaultPack(primaryQuickProduct) : null;
  const primaryQuickInStock = primaryQuickProduct ? isProductInStock(primaryQuickProduct) : false;

  return (
    <>
      <PageMeta
        title={
          activeProduct
            ? `${activeProduct.name} | Shop Dellicio`
            : 'Shop Dry Roasted W240 Cashews | Dellicio by Kairali Delights'
        }
        description={
          activeProduct
            ? activeProduct.description
            : 'Shop Dellicio Slightly Salty & Pepper Flavoured handpicked jumbo W240 dry roasted cashews. Zero oil, zero preservatives, 10% off on MRP.'
        }
        path={activeProduct ? `/shop/${activeProduct.slug}` : '/shop'}
        jsonLd={shopJsonLd}
      />

      {/* Page Header with Breadcrumb */}
      <section className="pt-8 sm:pt-12 pb-6 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-brown/70 mb-4">
            <Link to="/" className="hover:text-amber-dark transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="text-brown" aria-current="page">
              Shop
            </span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="font-display font-extrabold text-h1 text-brown">
                Shop Dellicio Cashews
              </h1>
              <p className="mt-3 text-base sm:text-[17px] text-ink/80 leading-relaxed">
                Handpicked jumbo W240 grade cashews, dry roasted with zero added oil and zero artificial preservatives. Choose your favourite flavour and enjoy an automatic 10% off on MRP.
              </p>
            </div>

            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-[20px] bg-gold/30 border border-gold/50 text-brown self-start lg:self-auto">
              <span className="w-10 h-10 rounded-full bg-brown text-gold flex items-center justify-center shrink-0">
                <Percent className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="text-sm leading-tight">
                <strong className="font-display font-bold block">10% Off on MRP</strong>
                <span className="text-xs text-brown/80">Applied automatically to every pack</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="pt-2 pb-16 sm:pb-24 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {products.length === 0 ? (
            <div className="rounded-[24px] bg-white border border-peach p-10 text-center shadow-soft">
              <p className="font-display font-bold text-xl text-brown">
                No products available right now
              </p>
              <p className="text-sm text-ink/70 mt-2">
                Fresh batches are roasting — please check back shortly.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
              {products.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  reviews={reviews}
                  index={idx}
                  onQuickView={handleOpenProduct}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Sticky Mobile Bottom Quick-Add Bar on Shop View (hidden when modal already has its own bar) */}
      {!activeProduct && primaryQuickProduct && primaryQuickPack && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-peach px-4 pt-3 pb-safe flex items-center justify-between gap-3 shadow-float">
          <div className="min-w-0">
            <p className="text-xs font-bold text-brown truncate">
              {primaryQuickProduct.shortName}
            </p>
            <div className="flex items-baseline gap-1.5">
              <span className="font-display font-extrabold text-lg text-brown">
                {formatINR(primaryQuickPack.offerPrice)}
              </span>
              <span className="text-xs text-ink/50 line-through">
                {formatINR(primaryQuickPack.mrp)}
              </span>
              <span className={`text-[11px] font-bold ${primaryQuickInStock ? 'text-leaf' : 'text-chilli'}`}>
                {primaryQuickInStock ? '10% OFF' : 'Out of Stock'}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={!primaryQuickInStock}
            onClick={() => addItem(primaryQuickProduct, primaryQuickPack, 1, { openDrawer: true })}
            className={`min-h-[44px] px-4 rounded-full font-display font-bold text-xs inline-flex items-center gap-1.5 shrink-0 ${
              primaryQuickInStock
                ? 'bg-amber text-white shadow-sm'
                : 'bg-ink/10 text-ink/50 cursor-not-allowed'
            }`}
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>{primaryQuickInStock ? 'Add to Cart' : 'Out of Stock'}</span>
          </button>
        </div>
      )}

      {/* Product Detail Modal triggered by Quick View or /shop/:slug */}
      {activeProduct && (
        <ProductModal
          product={activeProduct}
          initialPack={selectedInitialPack}
          onClose={handleCloseProduct}
        />
      )}
    </>
  );
}
