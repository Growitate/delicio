import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from 'react';
import {
  PRODUCTS as DEFAULT_PRODUCTS,
  normalizeClientProduct,
  calculateOfferPrice,
  DISCOUNT_PERCENT,
} from '../data/products';
import { ADMIN_BASE_PATH } from '../config/adminConfig';

const STORAGE_PRODUCTS_KEY = 'dellicio_store_products_v1';
const STORAGE_ORDERS_KEY = 'dellicio_store_orders_v1';

const StoreContext = createContext(null);

function readLocal(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private mode errors
  }
}

function getBootstrappedProducts() {
  if (
    typeof window !== 'undefined' &&
    Array.isArray(window.__DELLICIO_PRODUCTS__) &&
    window.__DELLICIO_PRODUCTS__.length > 0
  ) {
    return window.__DELLICIO_PRODUCTS__;
  }
  return null;
}

export function StoreProvider({ children }) {
  const bootstrappedProducts = useMemo(() => getBootstrappedProducts(), []);

  const [products, setProducts] = useState(() => {
    if (bootstrappedProducts) {
      writeLocal(STORAGE_PRODUCTS_KEY, bootstrappedProducts);
      return bootstrappedProducts.map(normalizeClientProduct);
    }
    const cached = readLocal(STORAGE_PRODUCTS_KEY, null);
    if (Array.isArray(cached) && cached.length > 0) {
      return cached.map(normalizeClientProduct);
    }
    return DEFAULT_PRODUCTS;
  });

  const [orders, setOrders] = useState(() => {
    const cached = readLocal(STORAGE_ORDERS_KEY, []);
    return Array.isArray(cached) ? cached : [];
  });

  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const applyServerSnapshot = useCallback((data) => {
    if (Array.isArray(data?.products)) {
      const normalized = data.products.map(normalizeClientProduct);
      setProducts(normalized);
      writeLocal(STORAGE_PRODUCTS_KEY, data.products);
    }
    if (Array.isArray(data?.orders)) {
      setOrders(data.orders);
      writeLocal(STORAGE_ORDERS_KEY, data.orders);
    }
    setLastSyncedAt(data?.updatedAt || new Date().toISOString());
  }, []);

  const refreshStore = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch(`/api/store?t=${Date.now()}`, {
        cache: 'no-store',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      applyServerSnapshot(data);
    } catch {
      // Static fallback: retain cached localStorage / defaults
    } finally {
      setSyncing(false);
    }
  }, [applyServerSnapshot]);

  useEffect(() => {
    const isAdminPath =
      typeof window !== 'undefined' &&
      (window.location.pathname === ADMIN_BASE_PATH ||
        window.location.pathname.startsWith(`${ADMIN_BASE_PATH}/`));

    // Skip initial XHR waterfall on public storefront when server already inlined live products
    if (!bootstrappedProducts || isAdminPath) {
      refreshStore();
    }

    const onFocus = () => refreshStore();
    const onStorage = (e) => {
      if (e.key === STORAGE_PRODUCTS_KEY && e.newValue) {
        try {
          setProducts(JSON.parse(e.newValue).map(normalizeClientProduct));
        } catch {
          // ignore
        }
      }
      if (e.key === STORAGE_ORDERS_KEY && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('focus', onFocus);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('storage', onStorage);
    };
  }, [refreshStore]);

  const uploadImage = useCallback(async (file, prefix = 'product') => {
    const dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read selected image.'));
      reader.readAsDataURL(file);
    });

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, prefix }),
      });
      const json = await res.json();
      if (res.ok && json.success && json.url) {
        return json.url;
      }
      throw new Error(json.error || 'Upload failed');
    } catch {
      return dataUrl;
    }
  }, []);

  const addProduct = useCallback(async (payload) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to add product.');
      }
      if (Array.isArray(json.products)) {
        setProducts(json.products.map(normalizeClientProduct));
        writeLocal(STORAGE_PRODUCTS_KEY, json.products);
      }
      return { ok: true, product: normalizeClientProduct(json.product) };
    } catch (err) {
      // Local fallback if API unavailable
      const fallback = normalizeClientProduct({
        ...payload,
        id: `dellicio-${Date.now().toString(36)}`,
        slug:
          (payload.slug || payload.name || 'product')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '') || `product-${Date.now()}`,
      });
      setProducts((prev) => {
        const next = [...prev, fallback];
        writeLocal(STORAGE_PRODUCTS_KEY, next);
        return next;
      });
      return { ok: true, product: fallback, warning: err?.message };
    }
  }, []);

  const updateProduct = useCallback(async (id, updates) => {
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to update product.');
      }
      if (Array.isArray(json.products)) {
        setProducts(json.products.map(normalizeClientProduct));
        writeLocal(STORAGE_PRODUCTS_KEY, json.products);
      }
      return { ok: true, product: normalizeClientProduct(json.product) };
    } catch (err) {
      setProducts((prev) => {
        const next = prev.map((p) =>
          p.id === id ? normalizeClientProduct({ ...p, ...updates }) : p
        );
        writeLocal(STORAGE_PRODUCTS_KEY, next);
        return next;
      });
      return { ok: true, warning: err?.message };
    }
  }, []);

  const deleteProduct = useCallback(async (id) => {
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to delete product.');
      }
      if (Array.isArray(json.products)) {
        setProducts(json.products.map(normalizeClientProduct));
        writeLocal(STORAGE_PRODUCTS_KEY, json.products);
      }
      return { ok: true };
    } catch {
      setProducts((prev) => {
        const next = prev.filter((p) => p.id !== id);
        writeLocal(STORAGE_PRODUCTS_KEY, next);
        return next;
      });
      return { ok: true };
    }
  }, []);

  const toggleStock = useCallback(
    async (id, nextInStock) => {
      const existing = products.find((p) => p.id === id);
      const nextQty = nextInStock
        ? Math.max(1, Number(existing?.stockQty || 0) || 25)
        : 0;
      return updateProduct(id, { inStock: nextInStock, stockQty: nextQty });
    },
    [products, updateProduct]
  );

  const updateStockQty = useCallback(
    async (id, qty) => {
      const safeQty = Math.max(0, Math.round(Number(qty) || 0));
      return updateProduct(id, { stockQty: safeQty, inStock: safeQty > 0 });
    },
    [updateProduct]
  );

  const createOrder = useCallback(async (orderPayload) => {
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
        body: JSON.stringify(orderPayload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to save order.');
      }
      if (Array.isArray(json.orders)) {
        setOrders(json.orders);
        writeLocal(STORAGE_ORDERS_KEY, json.orders);
      }
      return { ok: true, order: json.order };
    } catch {
      const cleanItems = (orderPayload.items || []).map((item) => {
        const qty = Math.max(1, Number(item.quantity) || 1);
        const mrp = Math.max(0, Number(item.mrp) || 0);
        const offerPrice = Math.max(
          0,
          Number(item.offerPrice ?? calculateOfferPrice(mrp, DISCOUNT_PERCENT)) || 0
        );
        return { ...item, quantity: qty, mrp, offerPrice, lineTotal: offerPrice * qty };
      });
      const mrpSubtotal = cleanItems.reduce((s, i) => s + i.mrp * i.quantity, 0);
      const total = cleanItems.reduce((s, i) => s + i.lineTotal, 0);
      const localOrder = {
        id: `DEL-${Date.now().toString().slice(-5)}`,
        createdAt: new Date().toISOString(),
        status: orderPayload.status || 'Pending',
        source: orderPayload.source || 'Cart Checkout (WhatsApp)',
        customer: {
          name: orderPayload.customer?.name?.trim() || 'WhatsApp Customer',
          phone: orderPayload.customer?.phone?.trim() || '',
          address: orderPayload.customer?.address?.trim() || '',
          pincode: orderPayload.customer?.pincode?.trim() || '',
        },
        items: cleanItems,
        mrpSubtotal,
        discountTotal: Math.max(0, mrpSubtotal - total),
        total,
        notes: orderPayload.notes || '',
      };
      setOrders((prev) => {
        const next = [localOrder, ...prev];
        writeLocal(STORAGE_ORDERS_KEY, next);
        return next;
      });
      return { ok: true, order: localOrder };
    }
  }, []);

  const updateOrder = useCallback(async (id, updates) => {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to update order.');
      }
      if (Array.isArray(json.orders)) {
        setOrders(json.orders);
        writeLocal(STORAGE_ORDERS_KEY, json.orders);
      }
      return { ok: true, order: json.order };
    } catch {
      setOrders((prev) => {
        const next = prev.map((o) => (o.id === id ? { ...o, ...updates } : o));
        writeLocal(STORAGE_ORDERS_KEY, next);
        return next;
      });
      return { ok: true };
    }
  }, []);

  const deleteOrder = useCallback(async (id) => {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Failed to delete order.');
      }
      if (Array.isArray(json.orders)) {
        setOrders(json.orders);
        writeLocal(STORAGE_ORDERS_KEY, json.orders);
      }
      return { ok: true };
    } catch {
      setOrders((prev) => {
        const next = prev.filter((o) => o.id !== id);
        writeLocal(STORAGE_ORDERS_KEY, next);
        return next;
      });
      return { ok: true };
    }
  }, []);

  const flavourFilters = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.flavour).filter(Boolean)));
    return ['All', ...unique];
  }, [products]);

  const getProductBySlug = useCallback(
    (slug) => products.find((p) => p.slug === slug) || null,
    [products]
  );

  const value = useMemo(
    () => ({
      products,
      flavourFilters,
      getProductBySlug,
      orders,
      syncing,
      lastSyncedAt,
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
    }),
    [
      products,
      flavourFilters,
      getProductBySlug,
      orders,
      syncing,
      lastSyncedAt,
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
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
