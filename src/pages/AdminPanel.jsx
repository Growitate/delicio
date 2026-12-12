import { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Boxes,
  ShoppingBag,
  Lock,
  Plus,
  Pencil,
  Trash2,
  Eye,
  Search,
  RefreshCw,
  LogOut,
  ExternalLink,
  Menu,
  X,
  CheckCircle2,
  XCircle,
  Minus,
  FolderTree,
  TicketPercent,
  Image,
  SlidersHorizontal,
  BarChart3,
  Truck,
  BadgePercent,
  Users,
  ClipboardList,
} from 'lucide-react';
import dellicioLogo from '../assets/dellicio-logo.webp';
import {
  ADMIN_SESSION_KEY,
  LOCKED_MODULES,
  ORDER_STATUSES,
  ORDER_STATUS_STYLES,
} from '../config/adminConfig';
import { useStore } from '../context/StoreContext';
import { formatINR, getDefaultPack, isProductInStock } from '../data/products';
import { AdminLogin } from '../components/admin/AdminLogin';
import { ProductFormModal } from '../components/admin/ProductFormModal';
import { OrderDetailModal } from '../components/admin/OrderDetailModal';
import { ManualOrderModal } from '../components/admin/ManualOrderModal';
import { LockedModuleView } from '../components/admin/LockedModuleView';

const LOCKED_ICONS = {
  FolderTree,
  TicketPercent,
  Image,
  SlidersHorizontal,
  BarChart3,
  Truck,
  BadgePercent,
  Users,
};

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function AdminPanel() {
  const {
    products,
    orders,
    syncing,
    refreshStore,
    uploadImage,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleStock,
    updateStockQty,
    createOrder,
    updateOrder,
    deleteOrder,
  } = useStore();

  const [authenticated, setAuthenticated] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState('products');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Products state
  const [productSearch, setProductSearch] = useState('');
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);

  // Inventory state
  const [inventoryFilter, setInventoryFilter] = useState('all'); // 'all' | 'in' | 'out'
  const [busyProductId, setBusyProductId] = useState(null);

  // Orders state
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [manualOrderOpen, setManualOrderOpen] = useState(false);

  // Toast message
  const [toast, setToast] = useState(null);

  // Ensure admin page is never indexed by search engines
  useEffect(() => {
    document.title = 'Dellicio Admin Panel · Kairali Delights';
    let robotsTag = document.head.querySelector('meta[name="robots"]');
    const created = !robotsTag;
    const prevContent = robotsTag?.getAttribute('content') || '';
    if (!robotsTag) {
      robotsTag = document.createElement('meta');
      robotsTag.setAttribute('name', 'robots');
      document.head.appendChild(robotsTag);
    }
    robotsTag.setAttribute('content', 'noindex, nofollow');

    return () => {
      if (created) {
        robotsTag?.remove();
      } else if (prevContent) {
        robotsTag?.setAttribute('content', prevContent);
      } else {
        robotsTag?.remove();
      }
    };
  }, []);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3200);
  };

  const handleLoginSuccess = () => {
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } catch {
      // ignore
    }
    setAuthenticated(true);
    refreshStore();
  };

  const handleLogout = () => {
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // ignore
    }
    setAuthenticated(false);
  };

  const inStockCount = useMemo(
    () => products.filter((p) => isProductInStock(p)).length,
    [products]
  );
  const outOfStockCount = products.length - inStockCount;
  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'Pending').length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.flavour} ${p.grade} ${p.slug}`.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  const filteredInventory = useMemo(() => {
    return products.filter((p) => {
      const inStock = isProductInStock(p);
      if (inventoryFilter === 'in') return inStock;
      if (inventoryFilter === 'out') return !inStock;
      return true;
    });
  }, [products, inventoryFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderStatusFilter !== 'All' && order.status !== orderStatusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        order.id,
        order.customer?.name,
        order.customer?.phone,
        order.customer?.address,
        order.customer?.pincode,
        ...(order.items || []).map((i) => i.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const activeLockedModule = useMemo(
    () => LOCKED_MODULES.find((m) => m.id === activeTab) || null,
    [activeTab]
  );

  const handleSaveProduct = async (payload, editingId) => {
    if (editingId) {
      await updateProduct(editingId, payload);
      showToast(`Updated "${payload.name}"`);
    } else {
      await addProduct(payload);
      showToast(`Added "${payload.name}" to storefront`);
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!deletingProduct) return;
    const name = deletingProduct.name;
    await deleteProduct(deletingProduct.id);
    setDeletingProduct(null);
    showToast(`Deleted "${name}"`, 'warn');
  };

  const handleToggleStock = async (product, nextInStock) => {
    setBusyProductId(product.id);
    try {
      await toggleStock(product.id, nextInStock);
      showToast(
        `${product.shortName || product.name} marked ${nextInStock ? 'In Stock' : 'Out of Stock'}`
      );
    } finally {
      setBusyProductId(null);
    }
  };

  const handleAdjustStockQty = async (product, nextQty) => {
    setBusyProductId(product.id);
    try {
      await updateStockQty(product.id, nextQty);
    } finally {
      setBusyProductId(null);
    }
  };

  const handleInlineOrderStatus = async (orderId, nextStatus) => {
    await updateOrder(orderId, { status: nextStatus });
    showToast(`Order ${orderId} updated to ${nextStatus}`);
  };

  if (!authenticated) {
    return <AdminLogin onSuccess={handleLoginSuccess} />;
  }

  const activeMeta = {
    products: {
      title: 'Product Management',
      subtitle: 'Add, edit, or delete products displayed live on the Dellicio storefront.',
    },
    inventory: {
      title: 'Inventory Control',
      subtitle: 'Switch products between In Stock and Out of Stock or adjust available packs.',
    },
    orders: {
      title: 'Order Management',
      subtitle: 'Inspect customer order details, delivery info, line items, and dispatch status.',
    },
  };

  const headerInfo = activeLockedModule
    ? {
        title: activeLockedModule.label,
        subtitle: 'Locked module — view-only preview.',
      }
    : activeMeta[activeTab] || activeMeta.products;

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-brown-deep text-cream">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={dellicioLogo}
            alt="Dellicio"
            className="h-9 w-auto object-contain shrink-0"
          />
          <div className="min-w-0">
            <span className="font-display font-extrabold text-sm tracking-wide text-gold block leading-none">
              ADMIN PANEL
            </span>
            <span className="text-[11px] text-cream/65 block mt-1 truncate">
              Kairali Delights
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden w-9 h-9 rounded-full hover:bg-white/10 inline-flex items-center justify-center"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Unlocked Core Features */}
        <div>
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-gold/80">
            Active Controls
          </p>
          <nav className="space-y-1">
            <button
              type="button"
              onClick={() => selectTab('products')}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                activeTab === 'products'
                  ? 'bg-amber text-white shadow-sm'
                  : 'text-cream/85 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Package className="w-4 h-4 shrink-0" />
                <span>Products</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                  activeTab === 'products' ? 'bg-white/20 text-white' : 'bg-white/10 text-gold'
                }`}
              >
                {products.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => selectTab('inventory')}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                activeTab === 'inventory'
                  ? 'bg-amber text-white shadow-sm'
                  : 'text-cream/85 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Boxes className="w-4 h-4 shrink-0" />
                <span>Inventory</span>
              </span>
              {outOfStockCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-chilli text-white">
                  {outOfStockCount} Out
                </span>
              ) : (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    activeTab === 'inventory' ? 'bg-white/20 text-white' : 'bg-leaf/25 text-leaf-light'
                  }`}
                >
                  All In
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => selectTab('orders')}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors ${
                activeTab === 'orders'
                  ? 'bg-amber text-white shadow-sm'
                  : 'text-cream/85 hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <ShoppingBag className="w-4 h-4 shrink-0" />
                <span>Order Management</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
                  pendingOrdersCount > 0
                    ? 'bg-gold text-brown'
                    : activeTab === 'orders'
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-cream/80'
                }`}
              >
                {orders.length}
              </span>
            </button>
          </nav>
        </div>

        {/* 8 Locked Modules */}
        <div>
          <div className="px-3 mb-2 flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream/50">
              Locked Modules
            </p>
            <span className="text-[10px] font-bold text-gold/70 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              {LOCKED_MODULES.length}
            </span>
          </div>
          <nav className="space-y-1">
            {LOCKED_MODULES.map((mod) => {
              const Icon = LOCKED_ICONS[mod.icon] || Lock;
              const isSelected = activeTab === mod.id;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => selectTab(mod.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-2xl text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-white/15 text-gold border border-gold/30'
                      : 'text-cream/55 hover:bg-white/5 hover:text-cream/80'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0 opacity-75" />
                    <span className="truncate">{mod.label}</span>
                  </span>
                  <Lock className="w-3.5 h-3.5 shrink-0 text-gold/70" aria-label="Locked" />
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="p-3 pb-safe border-t border-white/10 space-y-1.5">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-cream/80 hover:bg-white/10 flex items-center justify-between transition-colors"
        >
          <span>View Live Storefront</span>
          <ExternalLink className="w-3.5 h-3.5 text-gold" />
        </a>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-red-200 hover:bg-chilli/25 flex items-center justify-between transition-colors"
        >
          <span>Sign Out &amp; Lock</span>
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] bg-cream text-ink flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen shadow-card z-20">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-brown/50 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-[100dvh] shadow-float">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-peach px-3.5 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="lg:hidden w-10 h-10 rounded-full bg-cream border border-peach text-brown inline-flex items-center justify-center shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display font-extrabold text-lg sm:text-2xl text-brown truncate leading-tight">
                  {headerInfo.title}
                </h1>
                <p className="text-[11px] sm:text-xs text-ink/60 truncate mt-0.5">{headerInfo.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => refreshStore()}
                title="Sync live data"
                aria-label="Sync live data"
                className="w-10 h-10 rounded-full bg-cream border border-peach hover:border-amber text-brown inline-flex items-center justify-center transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin text-amber-dark' : ''}`} />
              </button>

              {activeTab === 'products' && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProduct(null);
                    setProductModalOpen(true);
                  }}
                  className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-5 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden xs:inline">Add Product</span>
                  <span className="xs:hidden">Add</span>
                </button>
              )}

              {activeTab === 'orders' && (
                <button
                  type="button"
                  onClick={() => setManualOrderOpen(true)}
                  className="min-h-[40px] sm:min-h-[42px] px-3.5 sm:px-5 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="hidden xs:inline">Log Order</span>
                  <span className="xs:hidden">Log</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-6xl w-full mx-auto space-y-5 sm:space-y-6">
          {/* Quick Status Toast */}
          {toast && (
            <div
              role="status"
              className={`rounded-2xl px-4 py-3 text-sm font-semibold border shadow-soft flex items-center justify-between gap-3 ${
                toast.tone === 'warn'
                  ? 'bg-red-50 border-red-200 text-chilli'
                  : 'bg-leaf-light border-leaf/30 text-leaf'
              }`}
            >
              <span>{toast.message}</span>
              <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ==================== TAB 1: PRODUCTS (ADD / EDIT / DELETE) ==================== */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Summary Metrics */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                <div className="bg-white rounded-[18px] sm:rounded-[22px] border border-peach p-3.5 sm:p-5 shadow-soft">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-brown/60 truncate">
                    Products
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-brown mt-1 sm:mt-1.5 tabular-nums">
                    {products.length}
                  </p>
                  <p className="hidden sm:block text-xs text-ink/60 mt-1">Live on delicio.cyberpunk.co.in</p>
                </div>

                <div className="bg-white rounded-[18px] sm:rounded-[22px] border border-peach p-3.5 sm:p-5 shadow-soft">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-leaf truncate">
                    In Stock
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-leaf mt-1 sm:mt-1.5 tabular-nums">
                    {inStockCount}
                  </p>
                  <p className="hidden sm:block text-xs text-ink/60 mt-1">Available for customer orders</p>
                </div>

                <div className="bg-white rounded-[18px] sm:rounded-[22px] border border-peach p-3.5 sm:p-5 shadow-soft">
                  <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-chilli truncate">
                    Out of Stock
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-chilli mt-1 sm:mt-1.5 tabular-nums">
                    {outOfStockCount}
                  </p>
                  <p className="hidden sm:block text-xs text-ink/60 mt-1">Add to Cart paused on storefront</p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-brown/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products by name, flavour, or slug..."
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-full bg-white border border-peach text-sm focus:border-amber focus:outline-none shadow-sm"
                />
              </div>

              {/* Product Cards / Table */}
              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-peach p-10 text-center shadow-soft">
                  <Package className="w-10 h-10 text-brown/35 mx-auto mb-3" />
                  <h3 className="font-display font-bold text-lg text-brown">No products found</h3>
                  <p className="text-sm text-ink/65 mt-1">
                    Click &ldquo;Add Product&rdquo; to publish a new Dellicio item.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredProducts.map((product) => {
                    const pack = getDefaultPack(product);
                    const inStock = isProductInStock(product);
                    return (
                      <div
                        key={product.id}
                        className="bg-white rounded-[24px] border border-peach p-5 shadow-soft flex flex-col justify-between gap-4"
                      >
                        <div className="flex gap-4">
                          <div className="w-24 h-28 rounded-[18px] bg-cream border border-peach p-2 flex items-center justify-center shrink-0">
                            <img
                              src={product.images?.[0]?.src}
                              alt={product.name}
                              className={`max-h-full max-w-full object-contain ${
                                inStock ? '' : 'opacity-60 grayscale-[35%]'
                              }`}
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-peach text-brown text-[10px] font-bold uppercase tracking-[0.07em]">
                                {product.flavour}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.06em] ${
                                  inStock
                                    ? 'bg-leaf-light text-leaf'
                                    : 'bg-red-50 text-chilli'
                                }`}
                              >
                                {inStock ? `In Stock (${product.stockQty})` : 'Out of Stock'}
                              </span>
                            </div>

                            <h3 className="font-display font-bold text-base text-brown mt-2 leading-snug">
                              {product.name}
                            </h3>
                            <p className="text-xs text-ink/60 mt-0.5 truncate">
                              {product.grade}
                              {pack.weight ? ` · ${pack.weight}` : ''} · /shop/{product.slug}
                            </p>

                            <div className="mt-2.5 flex items-baseline gap-2">
                              <span className="font-display font-extrabold text-xl text-brown tabular-nums">
                                {formatINR(pack.offerPrice)}
                              </span>
                              <span className="text-xs text-ink/45 line-through tabular-nums">
                                MRP {formatINR(pack.mrp)}
                              </span>
                              <span className="text-[11px] font-bold text-leaf">
                                {pack.discountPercent ?? 5}% OFF
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="pt-3.5 border-t border-peach/70 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            disabled={busyProductId === product.id}
                            onClick={() => handleToggleStock(product, !inStock)}
                            className={`min-h-[38px] px-3.5 rounded-full text-xs font-bold border transition-colors ${
                              inStock
                                ? 'border-chilli/30 text-chilli hover:bg-red-50'
                                : 'border-leaf/40 text-leaf hover:bg-leaf-light'
                            }`}
                          >
                            {inStock ? 'Mark Out of Stock' : 'Mark In Stock'}
                          </button>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProduct(product);
                                setProductModalOpen(true);
                              }}
                              className="min-h-[38px] px-4 rounded-full bg-cream hover:bg-peach border border-peach text-brown text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingProduct(product)}
                              className="min-h-[38px] px-3.5 rounded-full bg-red-50 hover:bg-chilli hover:text-white text-chilli text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 2: INVENTORY (IN STOCK / OUT OF STOCK) ==================== */}
          {activeTab === 'inventory' && (
            <div className="space-y-6">
              {/* Filter Pills */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1.5 bg-white p-1.5 rounded-full border border-peach shadow-sm">
                  {[
                    { id: 'all', label: `All (${products.length})` },
                    { id: 'in', label: `In Stock (${inStockCount})` },
                    { id: 'out', label: `Out of Stock (${outOfStockCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setInventoryFilter(f.id)}
                      className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        inventoryFilter === f.id
                          ? 'bg-brown text-cream'
                          : 'text-brown/70 hover:text-brown'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Inventory Cards (< md, zero horizontal scroll) */}
              <div className="md:hidden space-y-3.5">
                {filteredInventory.length === 0 ? (
                  <div className="bg-white rounded-[22px] border border-peach p-8 text-center text-sm text-ink/60 shadow-soft">
                    No products match this inventory filter.
                  </div>
                ) : (
                  filteredInventory.map((product) => {
                    const pack = getDefaultPack(product);
                    const inStock = isProductInStock(product);
                    const isBusy = busyProductId === product.id;
                    return (
                      <div
                        key={product.id}
                        className="bg-white rounded-[22px] border border-peach p-4 shadow-soft space-y-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-14 h-16 rounded-xl bg-cream border border-peach p-1.5 flex items-center justify-center shrink-0">
                            <img
                              src={product.images?.[0]?.src}
                              alt={product.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-display font-bold text-sm text-brown leading-snug">
                              {product.name}
                            </p>
                            <p className="text-xs text-ink/55 mt-0.5 truncate">
                              {product.flavour} · {formatINR(pack.offerPrice)}
                            </p>
                            <div className="mt-1.5">
                              {inStock ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-leaf-light text-leaf text-[11px] font-bold">
                                  <CheckCircle2 className="w-3 h-3" />
                                  In Stock
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-chilli text-[11px] font-bold">
                                  <XCircle className="w-3 h-3" />
                                  Out of Stock
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-peach/60">
                          <span className="text-xs font-bold uppercase tracking-[0.06em] text-brown/70">
                            Quantity
                          </span>
                          <div className="inline-flex items-center rounded-full border border-peach bg-cream p-0.5">
                            <button
                              type="button"
                              disabled={isBusy || (product.stockQty || 0) <= 0}
                              onClick={() =>
                                handleAdjustStockQty(product, (product.stockQty || 0) - 1)
                              }
                              aria-label="Decrease stock"
                              className="w-9 h-9 rounded-full hover:bg-white text-brown inline-flex items-center justify-center disabled:opacity-35"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-10 text-center font-display font-bold text-sm text-brown tabular-nums">
                              {inStock ? product.stockQty ?? 0 : 0}
                            </span>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleAdjustStockQty(product, (product.stockQty || 0) + 1)
                              }
                              aria-label="Increase stock"
                              className="w-9 h-9 rounded-full hover:bg-white text-brown inline-flex items-center justify-center disabled:opacity-35"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 rounded-full bg-cream p-1 border border-peach">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStock(product, true)}
                            className={`min-h-[40px] rounded-full text-xs font-bold transition-colors ${
                              inStock
                                ? 'bg-leaf text-white shadow-sm'
                                : 'text-brown/65 hover:text-brown'
                            }`}
                          >
                            In Stock
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStock(product, false)}
                            className={`min-h-[40px] rounded-full text-xs font-bold transition-colors ${
                              !inStock
                                ? 'bg-chilli text-white shadow-sm'
                                : 'text-brown/65 hover:text-brown'
                            }`}
                          >
                            Out of Stock
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Desktop Inventory Table (md+) */}
              <div className="hidden md:block bg-white rounded-[24px] border border-peach shadow-soft overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-cream border-b border-peach text-[11px] font-bold uppercase tracking-[0.08em] text-brown/70">
                        <th className="py-3.5 px-5">Product</th>
                        <th className="py-3.5 px-4">Price</th>
                        <th className="py-3.5 px-4">Available Qty</th>
                        <th className="py-3.5 px-4">Storefront Status</th>
                        <th className="py-3.5 px-5 text-right">Stock Switch</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-peach/60 text-sm">
                      {filteredInventory.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-12 text-center text-ink/60">
                            No products match this inventory filter.
                          </td>
                        </tr>
                      ) : (
                        filteredInventory.map((product) => {
                          const pack = getDefaultPack(product);
                          const inStock = isProductInStock(product);
                          const isBusy = busyProductId === product.id;
                          return (
                            <tr key={product.id} className="hover:bg-cream/40 transition-colors">
                              <td className="py-4 px-5">
                                <div className="flex items-center gap-3.5">
                                  <div className="w-12 h-14 rounded-xl bg-cream border border-peach p-1 flex items-center justify-center shrink-0">
                                    <img
                                      src={product.images?.[0]?.src}
                                      alt={product.name}
                                      className="max-h-full max-w-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <p className="font-display font-bold text-brown">
                                      {product.name}
                                    </p>
                                    <p className="text-xs text-ink/55">
                                      {product.flavour} · {product.grade}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                <span className="font-display font-bold text-brown tabular-nums">
                                  {formatINR(pack.offerPrice)}
                                </span>
                                <span className="text-xs text-ink/45 block tabular-nums">
                                  MRP {formatINR(pack.mrp)}
                                </span>
                              </td>

                              <td className="py-4 px-4">
                                <div className="inline-flex items-center rounded-full border border-peach bg-cream p-0.5">
                                  <button
                                    type="button"
                                    disabled={isBusy || (product.stockQty || 0) <= 0}
                                    onClick={() =>
                                      handleAdjustStockQty(product, (product.stockQty || 0) - 1)
                                    }
                                    aria-label="Decrease stock"
                                    className="w-8 h-8 rounded-full hover:bg-white text-brown inline-flex items-center justify-center disabled:opacity-35"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-10 text-center font-display font-bold text-sm text-brown tabular-nums">
                                    {inStock ? product.stockQty ?? 0 : 0}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() =>
                                      handleAdjustStockQty(product, (product.stockQty || 0) + 1)
                                    }
                                    aria-label="Increase stock"
                                    className="w-8 h-8 rounded-full hover:bg-white text-brown inline-flex items-center justify-center disabled:opacity-35"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                {inStock ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-leaf-light text-leaf text-xs font-bold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    In Stock
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-50 text-chilli text-xs font-bold">
                                    <XCircle className="w-3.5 h-3.5" />
                                    Out of Stock
                                  </span>
                                )}
                              </td>

                              <td className="py-4 px-5 text-right whitespace-nowrap">
                                <div className="inline-flex rounded-full bg-cream p-1 border border-peach">
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleToggleStock(product, true)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                                      inStock
                                        ? 'bg-leaf text-white shadow-sm'
                                        : 'text-brown/65 hover:text-brown'
                                    }`}
                                  >
                                    In Stock
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleToggleStock(product, false)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                                      !inStock
                                        ? 'bg-chilli text-white shadow-sm'
                                        : 'text-brown/65 hover:text-brown'
                                    }`}
                                  >
                                    Out of Stock
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 3: ORDER MANAGEMENT ==================== */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Order Summary Stats */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-[22px] border border-peach p-4 sm:p-5 shadow-soft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-brown/60">
                    Total Orders
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-brown mt-1 tabular-nums">
                    {orders.length}
                  </p>
                </div>
                <div className="bg-white rounded-[22px] border border-peach p-4 sm:p-5 shadow-soft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-amber-dark">
                    Pending
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-amber-dark mt-1 tabular-nums">
                    {pendingOrdersCount}
                  </p>
                </div>
                <div className="bg-white rounded-[22px] border border-peach p-4 sm:p-5 shadow-soft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-leaf">
                    Delivered
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-leaf mt-1 tabular-nums">
                    {orders.filter((o) => o.status === 'Delivered').length}
                  </p>
                </div>
                <div className="bg-white rounded-[22px] border border-peach p-4 sm:p-5 shadow-soft">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-brown/60">
                    Total Order Value
                  </p>
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-brown mt-1 tabular-nums">
                    {formatINR(
                      orders
                        .filter((o) => o.status !== 'Cancelled')
                        .reduce((sum, o) => sum + Number(o.total || 0), 0)
                    )}
                  </p>
                </div>
              </div>

              {/* Search & Status Filter */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-brown/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search by Order ID, customer, phone, or item..."
                    className="w-full min-h-[42px] pl-10 pr-4 rounded-full bg-white border border-peach text-sm focus:border-amber focus:outline-none shadow-sm"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {['All', ...ORDER_STATUSES].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-colors ${
                        orderStatusFilter === st
                          ? 'bg-brown text-cream border-brown'
                          : 'bg-white text-brown/75 border-peach hover:border-amber'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Orders Table */}
              <div className="bg-white rounded-[24px] border border-peach shadow-soft overflow-hidden">
                {filteredOrders.length === 0 ? (
                  <div className="py-14 px-6 text-center">
                    <ClipboardList className="w-11 h-11 text-brown/30 mx-auto mb-3" />
                    <h3 className="font-display font-bold text-lg text-brown">
                      No orders recorded yet
                    </h3>
                    <p className="text-sm text-ink/65 mt-1 max-w-md mx-auto">
                      Storefront online payment gateway &amp; WhatsApp orders appear here automatically
                      with full customer, payment, and item details.
                    </p>
                    <button
                      type="button"
                      onClick={() => setManualOrderOpen(true)}
                      className="mt-5 min-h-[42px] px-5 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Log First Order</span>
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Mobile Order Cards (< md, zero horizontal scroll) */}
                    <div className="md:hidden divide-y divide-peach/70">
                      {filteredOrders.map((order) => {
                        const totalPacks = (order.items || []).reduce(
                          (s, i) => s + Number(i.quantity || 1),
                          0
                        );
                        return (
                          <div key={order.id} className="p-4 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-display font-extrabold text-base text-brown">
                                    {order.id}
                                  </p>
                                  {order.payment?.status === 'Paid' && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-leaf text-white">
                                      PAID
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-ink/55">
                                  {formatShortDate(order.createdAt)}
                                  {order.payment?.method ? ` · ${order.payment.method}` : ''}
                                </p>
                              </div>
                              <p className="font-display font-extrabold text-lg text-brown tabular-nums">
                                {formatINR(order.total || 0)}
                              </p>
                            </div>

                            <div className="text-xs space-y-1">
                              <p className="font-semibold text-brown">
                                {order.customer?.name || 'WhatsApp Customer'}
                                {order.customer?.phone ? (
                                  <span className="text-ink/60 font-normal">
                                    {' '}
                                    · {order.customer.phone}
                                  </span>
                                ) : null}
                              </p>
                              <p className="text-ink/70 line-clamp-2">
                                {(order.items || [])
                                  .map((i) => `${i.shortName || i.name} × ${i.quantity}`)
                                  .join(', ')}{' '}
                                ({totalPacks} pack{totalPacks !== 1 ? 's' : ''})
                              </p>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              <select
                                value={order.status || 'Pending'}
                                onChange={(e) =>
                                  handleInlineOrderStatus(order.id, e.target.value)
                                }
                                aria-label={`Status for order ${order.id}`}
                                className={`flex-1 min-h-[42px] px-3 rounded-full text-xs font-bold border focus:outline-none ${
                                  ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES.Pending
                                }`}
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st} className="bg-white text-ink">
                                    {st}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => setSelectedOrderId(order.id)}
                                className="min-h-[42px] px-4 rounded-full bg-brown text-cream text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Details</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Orders Table (md+) */}
                    <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-cream border-b border-peach text-[11px] font-bold uppercase tracking-[0.08em] text-brown/70">
                          <th className="py-3.5 px-5">Order ID &amp; Date</th>
                          <th className="py-3.5 px-4">Customer</th>
                          <th className="py-3.5 px-4">Items</th>
                          <th className="py-3.5 px-4">Total</th>
                          <th className="py-3.5 px-4">Status</th>
                          <th className="py-3.5 px-5 text-right">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-peach/60 text-sm">
                        {filteredOrders.map((order) => {
                          const totalPacks = (order.items || []).reduce(
                            (s, i) => s + Number(i.quantity || 1),
                            0
                          );
                          return (
                            <tr key={order.id} className="hover:bg-cream/40 transition-colors">
                              <td className="py-4 px-5 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <p className="font-display font-extrabold text-brown">{order.id}</p>
                                  {order.payment?.status === 'Paid' && (
                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-leaf text-white">
                                      PAID
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-ink/55 mt-0.5">
                                  {formatShortDate(order.createdAt)}
                                </p>
                              </td>

                              <td className="py-4 px-4">
                                <p className="font-semibold text-brown">
                                  {order.customer?.name || 'WhatsApp Customer'}
                                </p>
                                <p className="text-xs text-ink/60 tabular-nums">
                                  {order.customer?.phone || order.source || 'Storefront Order'}
                                </p>
                              </td>

                              <td className="py-4 px-4 max-w-xs">
                                <p className="text-xs font-semibold text-brown truncate">
                                  {(order.items || [])
                                    .map((i) => `${i.shortName || i.name} × ${i.quantity}`)
                                    .join(', ')}
                                </p>
                                <p className="text-[11px] text-ink/55 mt-0.5">
                                  {totalPacks} pack{totalPacks !== 1 ? 's' : ''}
                                </p>
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap font-display font-extrabold text-brown tabular-nums">
                                {formatINR(order.total || 0)}
                              </td>

                              <td className="py-4 px-4 whitespace-nowrap">
                                <select
                                  value={order.status || 'Pending'}
                                  onChange={(e) =>
                                    handleInlineOrderStatus(order.id, e.target.value)
                                  }
                                  aria-label={`Status for order ${order.id}`}
                                  className={`px-3 py-1 rounded-full text-xs font-bold border focus:outline-none cursor-pointer ${
                                    ORDER_STATUS_STYLES[order.status] || ORDER_STATUS_STYLES.Pending
                                  }`}
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st} className="bg-white text-ink">
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>

                              <td className="py-4 px-5 text-right whitespace-nowrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrderId(order.id)}
                                  className="min-h-[36px] px-3.5 rounded-full bg-cream hover:bg-peach border border-peach text-brown text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>View Details</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  </>
                )}
              </div>
            </div>
          )}

          {/* ==================== LOCKED MODULES (ALL 8) ==================== */}
          {activeLockedModule && <LockedModuleView module={activeLockedModule} />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (< lg) */}
      <nav
        aria-label="Mobile admin navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-brown-deep/95 backdrop-blur-md border-t border-white/10 px-2 pt-1.5 pb-safe shadow-float"
      >
        <div className="grid grid-cols-4 gap-1 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => selectTab('products')}
            className={`min-h-[50px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === 'products' ? 'bg-amber text-white' : 'text-cream/75'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products</span>
          </button>

          <button
            type="button"
            onClick={() => selectTab('inventory')}
            className={`relative min-h-[50px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === 'inventory' ? 'bg-amber text-white' : 'text-cream/75'
            }`}
          >
            <Boxes className="w-4 h-4" />
            <span>Inventory</span>
            {outOfStockCount > 0 && (
              <span className="absolute top-1 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-chilli text-white text-[9px] font-bold flex items-center justify-center">
                {outOfStockCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => selectTab('orders')}
            className={`relative min-h-[50px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeTab === 'orders' ? 'bg-amber text-white' : 'text-cream/75'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Orders</span>
            {pendingOrdersCount > 0 && (
              <span className="absolute top-1 right-2 min-w-[16px] h-[16px] px-1 rounded-full bg-gold text-brown text-[9px] font-bold flex items-center justify-center">
                {pendingOrdersCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className={`min-h-[50px] rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
              activeLockedModule ? 'bg-white/15 text-gold' : 'text-cream/75'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Locked ({LOCKED_MODULES.length})</span>
          </button>
        </div>
      </nav>

      {/* Add / Edit Product Modal */}
      <ProductFormModal
        isOpen={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        onUploadImage={uploadImage}
      />

      {/* Delete Product Confirmation Modal */}
      {deletingProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brown/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md bg-white rounded-[24px] border border-peach shadow-float p-6 space-y-4">
            <h3 className="font-display font-extrabold text-xl text-brown">Delete Product?</h3>
            <p className="text-sm text-ink/75 leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-brown">{deletingProduct.name}</strong>? This immediately
              removes it from the live Dellicio storefront.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingProduct(null)}
                className="min-h-[42px] px-5 rounded-full border border-brown/25 text-brown font-display font-bold text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteProduct}
                className="min-h-[42px] px-6 rounded-full bg-chilli hover:bg-red-700 text-white font-display font-bold text-sm shadow-sm"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Details Modal */}
      <OrderDetailModal
        order={activeOrder}
        onClose={() => setSelectedOrderId(null)}
        onUpdateOrder={async (id, updates) => {
          await updateOrder(id, updates);
          showToast(`Order ${id} saved`);
        }}
        onDeleteOrder={async (id) => {
          await deleteOrder(id);
          showToast(`Order ${id} deleted`, 'warn');
        }}
      />

      {/* Manual Order Modal */}
      <ManualOrderModal
        isOpen={manualOrderOpen}
        products={products}
        onClose={() => setManualOrderOpen(false)}
        onCreateOrder={async (payload) => {
          const res = await createOrder(payload);
          showToast(`Order ${res.order?.id || ''} logged`);
        }}
      />
    </div>
  );
}
