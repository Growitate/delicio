import { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  DISCOUNT_PERCENT,
  calculateOfferPrice,
  formatINR,
  isProductInStock,
} from '../data/products';
import { SITE, buildWhatsAppLink } from '../data/site';
import { useStore } from './StoreContext';

export const DEFAULT_PACK_WEIGHT_GRAMS = 200;
export const SHIPPING_THRESHOLD_GRAMS = 1000; // 1 kg
export const SHIPPING_MRP_PERCENT = 5;
export const MAX_ORDER_WEIGHT_GRAMS = 2000; // 2 kg maximum per single order

export function parseWeightToGrams(weightInput) {
  const str = String(weightInput || '').trim();
  const match = /(\d+(?:\.\d+)?)\s*(kg|kgs|kilogram|kilograms|g|gm|gms|gram|grams)?/i.exec(str);
  if (!match) return DEFAULT_PACK_WEIGHT_GRAMS;
  const num = parseFloat(match[1]);
  if (!Number.isFinite(num) || num <= 0) return DEFAULT_PACK_WEIGHT_GRAMS;
  const unit = (match[2] || 'g').toLowerCase();
  const grams = unit.startsWith('k') ? Math.round(num * 1000) : Math.round(num);
  return grams > 0 ? grams : DEFAULT_PACK_WEIGHT_GRAMS;
}

export function formatWeightGrams(grams) {
  const safe = Math.max(0, Math.round(Number(grams) || 0));
  if (safe >= 1000) {
    return `${(safe / 1000).toFixed(2).replace(/\.?0+$/, '')} kg`;
  }
  return `${safe}g`;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('dellicio_cart_v1', []);
  const { products } = useStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartBumpCount, setCartBumpCount] = useState(0);
  const [cartLimitNotice, setCartLimitNotice] = useState('');

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => {
    setIsCartOpen(false);
    setCartLimitNotice('');
  }, []);

  const resolveStoredItemGrams = useCallback(
    (item) => {
      if (item?.weight) return parseWeightToGrams(item.weight);
      const liveProd = products?.find((p) => p.id === item?.productId);
      const livePack =
        liveProd?.packs?.find((pk) => pk.id === item?.packId) || liveProd?.packs?.[0];
      return parseWeightToGrams(livePack?.weight || '');
    },
    [products]
  );

  const addItem = useCallback(
    (product, pack, quantity = 1, { openDrawer = true } = {}) => {
      if (!isProductInStock(product)) return false;
      const packGrams = parseWeightToGrams(pack.weight);
      const key = `${product.id}__${pack.id}`;
      let addedAny = false;
      let hitCap = false;

      setItems((prev) => {
        const currentWeight = prev.reduce(
          (sum, it) => sum + resolveStoredItemGrams(it) * it.quantity,
          0
        );
        const remainingGrams = Math.max(0, MAX_ORDER_WEIGHT_GRAMS - currentWeight);
        const maxAddableQty = Math.floor(remainingGrams / packGrams);

        if (maxAddableQty <= 0) {
          hitCap = true;
          return prev;
        }

        const actualQty = Math.min(quantity, maxAddableQty);
        if (actualQty < quantity) {
          hitCap = true;
        }
        addedAny = true;

        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + actualQty,
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            shortName: product.shortName,
            flavour: product.flavour,
            packId: pack.id,
            weight: pack.weight,
            mrp: pack.mrp,
            offerPrice: pack.offerPrice,
            image: product.images[0]?.src || '',
            imageAlt: product.images[0]?.alt || product.name,
            quantity: actualQty,
          },
        ];
      });

      if (hitCap) {
        setCartLimitNotice(
          'Maximum order quantity is 2 kg per single order. For larger bulk orders, please contact us on WhatsApp.'
        );
      } else {
        setCartLimitNotice('');
      }

      if (addedAny) {
        setCartBumpCount((c) => c + 1);
      }
      if (openDrawer) {
        setIsCartOpen(true);
      }
      return addedAny;
    },
    [setItems, resolveStoredItemGrams]
  );

  const updateQuantity = useCallback(
    (key, nextQty) => {
      setItems((prev) => {
        if (nextQty <= 0) {
          setCartLimitNotice('');
          return prev.filter((item) => item.key !== key);
        }
        const target = prev.find((item) => item.key === key);
        if (!target) return prev;

        // Always allow decreasing quantity cleanly
        if (nextQty < target.quantity) {
          setCartLimitNotice('');
          return prev.map((item) => (item.key === key ? { ...item, quantity: nextQty } : item));
        }

        const targetGrams = resolveStoredItemGrams(target);
        const otherWeight = prev.reduce(
          (sum, it) => (it.key === key ? sum : sum + resolveStoredItemGrams(it) * it.quantity),
          0
        );
        const maxAllowedQty = Math.floor(
          Math.max(0, MAX_ORDER_WEIGHT_GRAMS - otherWeight) / targetGrams
        );

        if (nextQty > maxAllowedQty) {
          setCartLimitNotice(
            'Maximum order quantity is 2 kg per single order. For larger bulk orders, please contact us on WhatsApp.'
          );
          const clamped = Math.max(1, maxAllowedQty);
          return prev.map((item) => (item.key === key ? { ...item, quantity: clamped } : item));
        }

        setCartLimitNotice('');
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(99, nextQty) } : item
        );
      });
    },
    [setItems, resolveStoredItemGrams]
  );

  const removeItem = useCallback(
    (key) => {
      setCartLimitNotice('');
      setItems((prev) => prev.filter((item) => item.key !== key));
    },
    [setItems]
  );

  const clearCart = useCallback(() => {
    setCartLimitNotice('');
    setItems([]);
  }, [setItems]);

  const normalizedItems = useMemo(
    () =>
      items.map((item) => {
        const liveProduct = products?.find((p) => p.id === item.productId);
        const livePack =
          liveProduct?.packs?.find((pk) => pk.id === item.packId) || liveProduct?.packs?.[0];
        const mrp = livePack?.mrp ?? item.mrp;
        const weight = item.weight || livePack?.weight || '';
        return {
          ...item,
          mrp,
          weight,
          weightGrams: parseWeightToGrams(weight),
          offerPrice: calculateOfferPrice(mrp, DISCOUNT_PERCENT),
        };
      }),
    [items, products]
  );

  const totals = useMemo(() => {
    const itemCount = normalizedItems.reduce((sum, item) => sum + item.quantity, 0);
    const mrpSubtotal = normalizedItems.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    const itemsOfferSubtotal = normalizedItems.reduce(
      (sum, item) => sum + item.offerPrice * item.quantity,
      0
    );
    const discountTotal = Math.max(0, mrpSubtotal - itemsOfferSubtotal);
    const totalWeightGrams = normalizedItems.reduce(
      (sum, item) => sum + item.weightGrams * item.quantity,
      0
    );
    const exceedsOneKg = totalWeightGrams > SHIPPING_THRESHOLD_GRAMS;
    const isAtMaxWeight = totalWeightGrams >= MAX_ORDER_WEIGHT_GRAMS;
    const exceedsMaxWeight = totalWeightGrams > MAX_ORDER_WEIGHT_GRAMS;
    const shippingCharge = exceedsOneKg
      ? Math.round((mrpSubtotal * SHIPPING_MRP_PERCENT) / 100)
      : 0;
    const total = itemsOfferSubtotal + shippingCharge;

    return {
      itemCount,
      mrpSubtotal,
      itemsOfferSubtotal,
      discountTotal,
      totalWeightGrams,
      totalWeightLabel: formatWeightGrams(totalWeightGrams),
      exceedsOneKg,
      isAtMaxWeight,
      exceedsMaxWeight,
      shippingCharge,
      total,
    };
  }, [normalizedItems]);

  const buildCartWhatsAppUrl = useCallback(
    (customer = null) => {
      const lines = [
        `Hello ${SITE.parentCompany}! I would like to place an order for *${SITE.brandName}* Dry Roasted Cashews:`,
        '',
      ];

      normalizedItems.forEach((item, index) => {
        const lineTotal = item.offerPrice * item.quantity;
        const sizeLabel = item.weight ? ` — ${item.weight}` : '';
        lines.push(
          `${index + 1}. ${item.name}${sizeLabel} × ${item.quantity} = ${formatINR(lineTotal)} (MRP ${formatINR(item.mrp * item.quantity)})`
        );
      });

      lines.push('');
      lines.push(`Total Order Weight: ${totals.totalWeightLabel}`);
      lines.push(`MRP Subtotal: ${formatINR(totals.mrpSubtotal)}`);
      lines.push(`Offer Discount (${DISCOUNT_PERCENT}% OFF): -${formatINR(totals.discountTotal)}`);
      lines.push(
        totals.shippingCharge > 0
          ? `Shipping (${SHIPPING_MRP_PERCENT}% of MRP • > 1 kg): +${formatINR(totals.shippingCharge)}`
          : 'Shipping (up to 1 kg): Free'
      );
      lines.push(`*Total Payable: ${formatINR(totals.total)}*`);

      if (customer && (customer.name || customer.phone || customer.address || customer.pincode)) {
        lines.push('');
        lines.push('*Delivery Details:*');
        if (customer.name) lines.push(`Name: ${customer.name}`);
        if (customer.phone) lines.push(`Phone: ${customer.phone}`);
        if (customer.address) lines.push(`Address: ${customer.address}`);
        if (customer.pincode) lines.push(`Pincode: ${customer.pincode}`);
      }

      lines.push('');
      lines.push('Please confirm availability and dispatch details. Thank you!');

      return buildWhatsAppLink(lines.join('\n'));
    },
    [normalizedItems, totals]
  );

  const value = useMemo(
    () => ({
      items: normalizedItems,
      isCartOpen,
      cartBumpCount,
      cartLimitNotice,
      ...totals,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      buildCartWhatsAppUrl,
    }),
    [
      normalizedItems,
      isCartOpen,
      cartBumpCount,
      cartLimitNotice,
      totals,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      buildCartWhatsAppUrl,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
