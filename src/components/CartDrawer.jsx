import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Lock,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import {
  MAX_ORDER_WEIGHT_GRAMS,
  SHIPPING_MRP_PERCENT,
  useCart,
} from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { DISCOUNT_PERCENT, formatINR } from '../data/products';
import { SITE } from '../data/site';
import { TrustStrip } from './TrustStrip';
import { PaymentGatewayModal } from './PaymentGatewayModal';

function loadRazorpayCheckoutScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[data-razorpay-sdk="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.dataset.razorpaySdk = 'true';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Right slide-in mini cart drawer persisted via CartContext + localStorage.
 * Supports instant online Payment Gateway checkout ("Pay Now") as well as direct WhatsApp ordering.
 */
export function CartDrawer() {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    mrpSubtotal,
    discountTotal,
    shippingCharge,
    totalWeightGrams,
    totalWeightLabel,
    exceedsOneKg,
    isAtMaxWeight,
    exceedsMaxWeight,
    cartLimitNotice,
    total,
    itemCount,
    buildCartWhatsAppUrl,
  } = useCart();
  const { createOrder, refreshStore } = useStore();

  const prefersReducedMotion = useReducedMotion();
  const [showCheckoutForm, setShowCheckoutForm] = useState(true);
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
  });
  const [formError, setFormError] = useState('');
  const [paymentRetryAlert, setPaymentRetryAlert] = useState('');
  const [initializingGateway, setInitializingGateway] = useState(false);
  const [gatewaySession, setGatewaySession] = useState(null);
  const [razorpayReceiptOrder, setRazorpayReceiptOrder] = useState(null);
  const [checkoutItemsSnapshot, setCheckoutItemsSnapshot] = useState([]);

  useEffect(() => {
    if (!isCartOpen && !gatewaySession) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !gatewaySession) closeCart();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, gatewaySession, closeCart]);

  const serializeItems = (sourceItems = items) =>
    sourceItems.map((item) => ({
      productId: item.productId,
      packId: item.packId || '',
      slug: item.slug || '',
      name: item.name,
      shortName: item.shortName,
      flavour: item.flavour,
      weight: item.weight,
      quantity: item.quantity,
      mrp: item.mrp,
      offerPrice: item.offerPrice,
      image: item.image,
    }));

  const handlePayNow = async (e) => {
    e.preventDefault();
    if (items.length === 0 || initializingGateway) return;
    if (exceedsMaxWeight) {
      setFormError('Maximum order limit is 2 kg per single order. Please reduce pack quantity.');
      return;
    }

    const trimmedName = customer.name.trim();
    const trimmedPhone = customer.phone.trim();
    const trimmedPincode = customer.pincode.trim();
    const trimmedAddress = customer.address.trim();

    if (!trimmedName) {
      setShowCheckoutForm(true);
      setFormError('Please enter your full name to proceed to payment.');
      document.getElementById('cart-name')?.focus();
      return;
    }
    if (!/^[0-9+\-\s]{10,15}$/.test(trimmedPhone)) {
      setShowCheckoutForm(true);
      setFormError('Please enter a valid 10-digit phone number for delivery updates.');
      document.getElementById('cart-phone')?.focus();
      return;
    }
    if (!/^\d{6}$/.test(trimmedPincode)) {
      setShowCheckoutForm(true);
      setFormError('Please enter a valid 6-digit Indian delivery pincode.');
      document.getElementById('cart-pincode')?.focus();
      return;
    }
    if (trimmedAddress.length < 5) {
      setShowCheckoutForm(true);
      setFormError('Please enter your complete delivery address.');
      document.getElementById('cart-address')?.focus();
      return;
    }

    setFormError('');
    setPaymentRetryAlert('');
    setInitializingGateway(true);

    const payloadItems = serializeItems(items);
    const digitsOnlyPhone = trimmedPhone.replace(/\D/g, '').slice(-10);
    const normalizedContact = digitsOnlyPhone ? `+91${digitsOnlyPhone}` : trimmedPhone;
    const cleanCustomer = {
      name: trimmedName,
      phone: digitsOnlyPhone || trimmedPhone,
      pincode: trimmedPincode,
      address: trimmedAddress,
    };

    try {
      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: cleanCustomer,
          items: payloadItems,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to start payment gateway session.');
      }

      // Live / Test Razorpay Standard Checkout
      if (data.mode === 'razorpay' && data.keyId) {
        const sdkLoaded = await loadRazorpayCheckoutScript();
        if (!sdkLoaded || !window.Razorpay) {
          throw new Error('Could not load Razorpay Checkout SDK. Please check your connection.');
        }

        const rzp = new window.Razorpay({
          key: data.keyId,
          amount: data.amount,
          currency: data.currency || 'INR',
          name: SITE.brandName,
          description: `${SITE.parentCompany} — Dry Roasted W240 Cashews`,
          order_id: data.gatewayOrderId,
          prefill: {
            name: cleanCustomer.name,
            contact: normalizedContact,
          },
          notes: {
            shipping_pincode: cleanCustomer.pincode,
            shipping_address: cleanCustomer.address.slice(0, 180),
          },
          retry: {
            enabled: true,
            max_count: 3,
          },
          theme: { color: '#E8871E' },
          handler: async (rzpResponse) => {
            try {
              const verifyRes = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  mode: 'razorpay',
                  razorpay_order_id: rzpResponse.razorpay_order_id,
                  razorpay_payment_id: rzpResponse.razorpay_payment_id,
                  razorpay_signature: rzpResponse.razorpay_signature,
                  customer: cleanCustomer,
                  items: payloadItems,
                }),
              });
              const verifyJson = await verifyRes.json();
              if (verifyRes.ok && verifyJson.success) {
                clearCart();
                await refreshStore();
                setPaymentRetryAlert('');
                setRazorpayReceiptOrder(verifyJson.order);
                setGatewaySession(data);
              } else {
                setPaymentRetryAlert(
                  verifyJson.error ||
                    'Payment signature could not be verified. Please contact support with your payment reference.'
                );
              }
            } catch {
              setPaymentRetryAlert(
                'Network interrupted while confirming payment. If debited, our webhook will confirm your order automatically.'
              );
            }
          },
        });

        rzp.on('payment.failed', (failResp) => {
          const desc =
            failResp?.error?.description ||
            'Your payment could not be completed. No order was placed—tap Pay Now to retry.';
          setPaymentRetryAlert(desc);
        });

        rzp.open();
        return;
      }

      // Built-in Secure Payment Gateway modal when Razorpay keys are not yet added to .env
      setRazorpayReceiptOrder(null);
      setCheckoutItemsSnapshot(payloadItems);
      setGatewaySession(data);
    } catch (err) {
      setShowCheckoutForm(true);
      setFormError(err?.message || 'Unable to connect to payment gateway. Please try again.');
    } finally {
      setInitializingGateway(false);
    }
  };

  const handleConfirmGatewayPayment = async (methodLabel) => {
    const res = await fetch('/api/payments/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'gateway',
        gatewayOrderId: gatewaySession.gatewayOrderId,
        signatureToken: gatewaySession.signatureToken,
        paymentMethod: methodLabel,
        customer: {
          name: customer.name.trim(),
          phone: customer.phone.trim(),
          pincode: customer.pincode.trim(),
          address: customer.address.trim(),
        },
        items: checkoutItemsSnapshot,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Payment verification failed.');
    }

    clearCart();
    await refreshStore();
    return data.order;
  };

  const handleGatewayClose = (wasPaid) => {
    const paid = wasPaid || Boolean(razorpayReceiptOrder);
    setGatewaySession(null);
    setRazorpayReceiptOrder(null);
    setCheckoutItemsSnapshot([]);
    if (paid) {
      setCustomer({ name: '', phone: '', address: '', pincode: '' });
      setPaymentRetryAlert('');
      closeCart();
    }
  };

  const handleWhatsAppOrder = (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (exceedsMaxWeight) {
      setFormError('Maximum order limit is 2 kg per single order. Please reduce pack quantity.');
      return;
    }

    // Validate phone/pincode gently only if user started filling them
    if (customer.phone.trim() && !/^[0-9+\-\s]{10,15}$/.test(customer.phone.trim())) {
      setFormError('Please enter a valid 10-digit Indian phone number.');
      return;
    }
    if (customer.pincode.trim() && !/^\d{6}$/.test(customer.pincode.trim())) {
      setFormError('Please enter a valid 6-digit Indian pincode.');
      return;
    }

    setFormError('');
    createOrder({
      source: 'Direct WhatsApp Order',
      status: 'Pending',
      customer: {
        name: customer.name.trim() || 'WhatsApp Customer',
        phone: customer.phone.trim(),
        address: customer.address.trim(),
        pincode: customer.pincode.trim(),
      },
      items: serializeItems(items),
    });
    const url = buildCartWhatsAppUrl(customer);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <>
      <AnimatePresence>
        {isCartOpen && (
          <div
            className="fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
          >
            {/* Dimmed backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeCart}
              className="fixed inset-0 bg-brown/45 backdrop-blur-sm"
            />

            {/* Slide-in Drawer */}
            <motion.aside
              initial={prefersReducedMotion ? { x: 0 } : { x: '100%' }}
              animate={{ x: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 w-full max-w-[460px] h-[100dvh] bg-cream shadow-float flex flex-col"
            >
              {/* Header */}
              <div className="px-5 py-4 bg-white border-b border-peach flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5">
                  <span className="w-10 h-10 rounded-full bg-peach text-brown flex items-center justify-center">
                    <ShoppingBag className="w-5 h-5" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display font-bold text-lg text-brown leading-none">
                      Your Cart
                    </h2>
                    <p className="text-xs text-ink/65 mt-0.5">
                      {itemCount === 0
                        ? 'No packs selected yet'
                        : `${itemCount} pack${itemCount > 1 ? 's' : ''} (${totalWeightLabel}) • ${DISCOUNT_PERCENT}% off MRP`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeCart}
                  aria-label="Close cart"
                  className="w-11 h-11 rounded-full hover:bg-peach/70 text-brown inline-flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5" strokeWidth={1.75} />
                </button>
              </div>

              {/* Content Area */}
              {items.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
                  <div className="w-20 h-20 rounded-full bg-peach/70 flex items-center justify-center text-amber-dark mb-4">
                    <ShoppingBag className="w-9 h-9" strokeWidth={1.5} aria-hidden="true" />
                  </div>
                  <h3 className="font-display font-bold text-xl text-brown">
                    Your snack pouch is empty
                  </h3>
                  <p className="text-sm text-ink/75 mt-2 max-w-xs">
                    Explore our handpicked W240 dry roasted cashews in Slightly Salty &amp; Pepper Flavoured—with {DISCOUNT_PERCENT}% off on MRP.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeCart}
                    className="mt-6 min-h-[46px] px-7 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <span>Browse Shop</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <>
                  <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-5 py-4 space-y-4">
                    {/* Line Items */}
                    <ul className="space-y-3">
                      {items.map((item) => (
                        <li
                          key={item.key}
                          className="bg-white rounded-[20px] p-3.5 border border-peach shadow-sm flex gap-3.5"
                        >
                          <img
                            src={item.image}
                            alt={item.imageAlt}
                            width="72"
                            height="90"
                            className="w-[68px] h-[84px] rounded-[14px] object-contain bg-cream p-1.5 shrink-0"
                          />
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-display font-bold text-sm text-brown leading-snug">
                                  {item.name}
                                </h3>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(item.key)}
                                aria-label={`Remove ${item.name}`}
                                className="w-8 h-8 rounded-full text-ink/50 hover:text-chilli hover:bg-peach/50 inline-flex items-center justify-center shrink-0 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" strokeWidth={1.6} />
                              </button>
                            </div>

                            <div className="mt-2.5 flex items-center justify-between gap-2">
                              {/* Stepper */}
                              <div className="inline-flex items-center rounded-full border border-peach bg-cream">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.key, item.quantity - 1)}
                                  aria-label="Decrease quantity"
                                  className="w-9 h-9 rounded-full hover:bg-white text-brown inline-flex items-center justify-center"
                                >
                                  <Minus className="w-3.5 h-3.5" strokeWidth={1.8} />
                                </button>
                                <span className="w-8 text-center font-display font-bold text-sm text-brown tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  disabled={
                                    totalWeightGrams + (item.weightGrams || 200) >
                                    MAX_ORDER_WEIGHT_GRAMS
                                  }
                                  onClick={() => updateQuantity(item.key, item.quantity + 1)}
                                  aria-label="Increase quantity"
                                  title={
                                    totalWeightGrams + (item.weightGrams || 200) >
                                    MAX_ORDER_WEIGHT_GRAMS
                                      ? 'Maximum 2 kg per single order'
                                      : 'Increase quantity'
                                  }
                                  className="w-9 h-9 rounded-full hover:bg-white disabled:opacity-35 disabled:hover:bg-transparent disabled:cursor-not-allowed text-brown inline-flex items-center justify-center"
                                >
                                  <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
                                </button>
                              </div>

                              {/* Line price */}
                              <div className="text-right">
                                <div className="font-display font-extrabold text-base text-brown">
                                  {formatINR(item.offerPrice * item.quantity)}
                                </div>
                                <div className="text-[11px] text-ink/50 line-through">
                                  {formatINR(item.mrp * item.quantity)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>

                    {(isAtMaxWeight || cartLimitNotice) && (
                      <div
                        role="status"
                        className="rounded-[16px] bg-gold/25 border border-gold/60 px-3.5 py-2.5 text-xs text-brown leading-relaxed"
                      >
                        <strong className="font-display font-bold block">
                          {exceedsMaxWeight
                            ? 'Order exceeds 2 kg single-order limit'
                            : '2 kg maximum order limit reached'}
                        </strong>
                        <span>
                          {exceedsMaxWeight
                            ? 'Please reduce pack quantity to 2 kg or less to check out.'
                            : cartLimitNotice ||
                              'Single orders are capped at 2 kg. For larger bulk orders, please '}
                          {!exceedsMaxWeight && !cartLimitNotice && (
                            <Link
                              to="/contact"
                              onClick={closeCart}
                              className="font-bold underline hover:text-amber-dark"
                            >
                              contact us
                            </Link>
                          )}
                          {!exceedsMaxWeight && !cartLimitNotice && '.'}
                        </span>
                      </div>
                    )}

                    {/* Shipping & Contact Details Form */}
                    <div className="bg-white rounded-[20px] border border-peach overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setShowCheckoutForm((v) => !v)}
                        aria-expanded={showCheckoutForm}
                        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-cream/60 transition-colors"
                      >
                        <div>
                          <span className="font-display font-bold text-sm text-brown block">
                            Shipping &amp; Contact Details
                          </span>
                          <span className="text-[11px] text-ink/65">
                            Used for doorstep delivery &amp; instant order updates
                          </span>
                        </div>
                        {showCheckoutForm ? (
                          <ChevronUp className="w-4 h-4 text-brown shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-brown shrink-0" />
                        )}
                      </button>

                      {showCheckoutForm && (
                        <div className="px-4 pb-4 pt-1 space-y-2.5 border-t border-peach/60">
                          <div>
                            <label htmlFor="cart-name" className="sr-only">
                              Full Name
                            </label>
                            <input
                              id="cart-name"
                              type="text"
                              value={customer.name}
                              onChange={(e) => {
                                setCustomer((c) => ({ ...c, name: e.target.value }));
                                if (formError) setFormError('');
                              }}
                              placeholder="Your full name *"
                              className="w-full min-h-[42px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-1 xs:grid-cols-2 gap-2.5">
                            <div>
                              <label htmlFor="cart-phone" className="sr-only">
                                Phone Number
                              </label>
                              <input
                                id="cart-phone"
                                type="tel"
                                value={customer.phone}
                                onChange={(e) => {
                                  setCustomer((c) => ({ ...c, phone: e.target.value }));
                                  if (formError) setFormError('');
                                }}
                                placeholder="Phone (10 digits) *"
                                className="w-full min-h-[42px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none"
                              />
                            </div>
                            <div>
                              <label htmlFor="cart-pincode" className="sr-only">
                                Pincode
                              </label>
                              <input
                                id="cart-pincode"
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={customer.pincode}
                                onChange={(e) => {
                                  setCustomer((c) => ({ ...c, pincode: e.target.value }));
                                  if (formError) setFormError('');
                                }}
                                placeholder="6-digit Pincode *"
                                className="w-full min-h-[42px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none"
                              />
                            </div>
                          </div>
                          <div>
                            <label htmlFor="cart-address" className="sr-only">
                              Delivery Address
                            </label>
                            <textarea
                              id="cart-address"
                              rows={2}
                              value={customer.address}
                              onChange={(e) => {
                                setCustomer((c) => ({ ...c, address: e.target.value }));
                                if (formError) setFormError('');
                              }}
                              placeholder="House / Flat, Street, Landmark, City, State *"
                              className="w-full p-3 rounded-input bg-cream/70 border border-peach text-sm text-ink placeholder:text-ink/50 focus:bg-white focus:border-amber focus:outline-none resize-none"
                            />
                          </div>
                          {formError && (
                            <p role="alert" className="text-xs text-chilli font-semibold">
                              {formError}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <TrustStrip variant="compact" className="px-1" />
                  </div>

                  {/* Sticky Summary Footer */}
                  <div className="bg-white border-t border-peach px-4 sm:px-5 pt-3.5 pb-safe-lg space-y-2.5 shrink-0 shadow-soft">
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between text-ink/75">
                        <span>MRP Subtotal</span>
                        <span>{formatINR(mrpSubtotal)}</span>
                      </div>
                      <div className="flex justify-between text-leaf font-semibold">
                        <span>Offer Discount ({DISCOUNT_PERCENT}% OFF)</span>
                        <span>-{formatINR(discountTotal)}</span>
                      </div>
                      <div className="flex justify-between text-ink/75">
                        <span>
                          Shipping{' '}
                          <span className="text-xs text-ink/55">
                            ({exceedsOneKg ? `${SHIPPING_MRP_PERCENT}% of MRP • ${totalWeightLabel}` : `${totalWeightLabel} ≤ 1 kg`})
                          </span>
                        </span>
                        {shippingCharge > 0 ? (
                          <span className="font-semibold text-brown">
                            +{formatINR(shippingCharge)}
                          </span>
                        ) : (
                          <span className="font-semibold text-leaf">Free</span>
                        )}
                      </div>
                      <div className="flex justify-between items-baseline pt-1.5 border-t border-peach">
                        <span className="font-display font-bold text-base text-brown">
                          Total Payable
                        </span>
                        <span className="font-display font-extrabold text-2xl text-brown">
                          {formatINR(total)}
                        </span>
                      </div>
                    </div>

                    {paymentRetryAlert && (
                      <div
                        role="alert"
                        className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-chilli"
                      >
                        {paymentRetryAlert}
                      </div>
                    )}

                    {/* Primary Payment Gateway CTA */}
                    <button
                      type="button"
                      disabled={initializingGateway || exceedsMaxWeight}
                      onClick={handlePayNow}
                      className="w-full min-h-[50px] px-6 rounded-full bg-amber hover:bg-amber-dark disabled:opacity-60 disabled:cursor-not-allowed text-white font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 shadow-card transition-colors"
                    >
                      {initializingGateway ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                          <span>Connecting to Payment Gateway...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" strokeWidth={2.1} aria-hidden="true" />
                          <span>
                            {paymentRetryAlert ? 'Retry Payment' : 'Pay Now'} • {formatINR(total)}
                          </span>
                        </>
                      )}
                    </button>

                    {/* Secondary Assisted Ordering Option (replaces "Checkout on WhatsApp") */}
                    <button
                      type="button"
                      disabled={exceedsMaxWeight}
                      onClick={handleWhatsAppOrder}
                      className="w-full min-h-[44px] px-5 rounded-full bg-leaf/10 hover:bg-leaf disabled:opacity-50 disabled:cursor-not-allowed text-leaf hover:text-white border border-leaf/35 font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
                      <span>Place Order via WhatsApp</span>
                    </button>

                    <p className="text-[11px] text-center text-ink/60 leading-relaxed pt-0.5">
                      <span className="inline-flex items-center gap-1 font-semibold text-brown/80">
                        <ShieldCheck className="w-3.5 h-3.5 text-leaf inline" />
                        100% Secure Checkout (UPI, Cards &amp; Netbanking).
                      </span>{' '}
                      By ordering, you agree to our{' '}
                      <Link to="/terms" onClick={closeCart} className="underline hover:text-brown">
                        Terms
                      </Link>{' '}
                      &amp;{' '}
                      <Link to="/refund" onClick={closeCart} className="underline hover:text-brown">
                        Refund Policy
                      </Link>
                      .
                    </p>
                  </div>
                </>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Integrated Secure Payment Gateway & Razorpay Receipt Modal */}
      <PaymentGatewayModal
        isOpen={Boolean(gatewaySession)}
        session={gatewaySession}
        initialConfirmedOrder={razorpayReceiptOrder}
        customer={{
          name: customer.name.trim(),
          phone: customer.phone.trim(),
          pincode: customer.pincode.trim(),
          address: customer.address.trim(),
        }}
        onClose={handleGatewayClose}
        onConfirmPayment={handleConfirmGatewayPayment}
      />
    </>
  );
}
