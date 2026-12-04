import { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { DISCOUNT_PERCENT, formatINR, isProductInStock } from '../data/products';
import { SITE, buildWhatsAppLink } from '../data/site';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useLocalStorage('dellicio_cart_v1', []);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartBumpCount, setCartBumpCount] = useState(0);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback(
    (product, pack, quantity = 1, { openDrawer = true } = {}) => {
      if (!isProductInStock(product)) return false;
      const key = `${product.id}__${pack.id}`;
      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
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
            quantity,
          },
        ];
      });

      setCartBumpCount((c) => c + 1);
      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [setItems]
  );

  const updateQuantity = useCallback(
    (key, nextQty) => {
      setItems((prev) => {
        if (nextQty <= 0) {
          return prev.filter((item) => item.key !== key);
        }
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: Math.min(99, nextQty) } : item
        );
      });
    },
    [setItems]
  );

  const removeItem = useCallback(
    (key) => {
      setItems((prev) => prev.filter((item) => item.key !== key));
    },
    [setItems]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, [setItems]);

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const mrpSubtotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    const total = items.reduce((sum, item) => sum + item.offerPrice * item.quantity, 0);
    const discountTotal = Math.max(0, mrpSubtotal - total);
    return { itemCount, mrpSubtotal, discountTotal, total };
  }, [items]);

  const buildCartWhatsAppUrl = useCallback(
    (customer = null) => {
      const lines = [
        `Hello ${SITE.parentCompany}! I would like to place an order for *${SITE.brandName}* Dry Roasted Cashews:`,
        '',
      ];

      items.forEach((item, index) => {
        const lineTotal = item.offerPrice * item.quantity;
        const sizeLabel = item.weight ? ` — ${item.weight}` : '';
        lines.push(
          `${index + 1}. ${item.name}${sizeLabel} × ${item.quantity} = ${formatINR(lineTotal)} (MRP ${formatINR(item.mrp * item.quantity)})`
        );
      });

      lines.push('');
      lines.push(`MRP Subtotal: ${formatINR(totals.mrpSubtotal)}`);
      lines.push(`Offer Discount (${DISCOUNT_PERCENT}% OFF): -${formatINR(totals.discountTotal)}`);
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
    [items, totals]
  );

  const value = useMemo(
    () => ({
      items,
      isCartOpen,
      cartBumpCount,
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
      items,
      isCartOpen,
      cartBumpCount,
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
