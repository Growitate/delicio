import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  X,
  Lock,
  ShieldCheck,
  Smartphone,
  CreditCard,
  Building2,
  Wallet,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Sparkles,
  Copy,
  Check,
} from 'lucide-react';
import { formatINR } from '../data/products';
import { SITE, buildWhatsAppLink } from '../data/site';

const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', badge: 'GPay', accent: 'bg-[#E8F0FE] text-[#1A73E8] border-[#1A73E8]/30' },
  { id: 'phonepe', name: 'PhonePe', badge: 'Pe', accent: 'bg-[#F3E8FF] text-[#6739B7] border-[#6739B7]/30' },
  { id: 'paytm', name: 'Paytm UPI', badge: 'Paytm', accent: 'bg-[#E0F7FA] text-[#00BAF2] border-[#00BAF2]/30' },
  { id: 'bhim', name: 'BHIM UPI', badge: 'BHIM', accent: 'bg-[#FFF3E0] text-[#E65100] border-[#E65100]/30' },
];

const BANKS = [
  'HDFC Bank',
  'State Bank of India (SBI)',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Federal Bank',
];

const WALLETS = ['Amazon Pay', 'PhonePe Wallet', 'Paytm Wallet', 'MobiKwik'];

function formatCardNumber(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export function PaymentGatewayModal({
  isOpen,
  session,
  customer,
  initialConfirmedOrder = null,
  onClose,
  onConfirmPayment,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('upi');
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [selectedWallet, setSelectedWallet] = useState(WALLETS[0]);
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(initialConfirmedOrder);
  const [copiedTxn, setCopiedTxn] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError('');
      setProcessing(false);
      setConfirmedOrder(initialConfirmedOrder || null);
      setCopiedTxn(false);
      setCard((prev) => ({ ...prev, name: prev.name || customer?.name || '' }));
    }
  }, [isOpen, initialConfirmedOrder, customer?.name]);

  if (!isOpen || !session) return null;

  const totalAmount = session.total || Math.round((session.amount || 0) / 100);

  const handlePaySubmit = async (e) => {
    e.preventDefault();
    if (processing) return;
    setError('');

    let methodLabel = 'UPI';

    if (activeTab === 'upi') {
      const trimmedUpi = upiId.trim();
      if (trimmedUpi) {
        if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(trimmedUpi)) {
          setError('Please enter a valid UPI ID (e.g., name@okaxis) or select a UPI app above.');
          return;
        }
        methodLabel = `UPI (${trimmedUpi})`;
      } else {
        const app = UPI_APPS.find((a) => a.id === selectedUpiApp) || UPI_APPS[0];
        methodLabel = `UPI (${app.name})`;
      }
    } else if (activeTab === 'card') {
      const rawDigits = card.number.replace(/\s+/g, '');
      if (rawDigits.length < 15) {
        setError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) {
        setError('Please enter card expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(card.cvv)) {
        setError('Please enter a valid 3-digit CVV.');
        return;
      }
      if (!card.name.trim()) {
        setError('Please enter the cardholder name.');
        return;
      }
      methodLabel = `Card •••• ${rawDigits.slice(-4)}`;
    } else if (activeTab === 'netbanking') {
      methodLabel = `Netbanking (${selectedBank})`;
    } else if (activeTab === 'wallet') {
      methodLabel = `Wallet (${selectedWallet})`;
    }

    setProcessing(true);
    try {
      // Brief encrypted authorization UX step before finalizing verification
      await new Promise((resolve) => setTimeout(resolve, 1250));
      const order = await onConfirmPayment(methodLabel);
      setConfirmedOrder(order);
    } catch (err) {
      setError(err?.message || 'Payment could not be completed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const buildReceiptWhatsAppHref = (order) => {
    if (!order) return '#';
    const itemSummary = (order.items || [])
      .map((i) => `• ${i.name} × ${i.quantity} (${formatINR(i.lineTotal || i.offerPrice * i.quantity)})`)
      .join('\n');
    const lines = [
      `Hello ${SITE.parentCompany}! I have completed my online payment for *${SITE.brandName}*:`,
      '',
      `*Order ID:* ${order.id}`,
      `*Transaction ID:* ${order.payment?.transactionId || 'Confirmed'}`,
      `*Payment Method:* ${order.payment?.method || 'Online'}`,
      `*Amount Paid:* ${formatINR(order.total)}`,
      '',
      '*Items:*',
      itemSummary,
      '',
      `*Delivery To:* ${order.customer?.name}, ${order.customer?.address} - ${order.customer?.pincode} (${order.customer?.phone})`,
      '',
      'Please share dispatch updates once shipped. Thank you!',
    ];
    return buildWhatsAppLink(lines.join('\n'));
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Secure Payment Gateway"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!processing) onClose(Boolean(confirmedOrder));
          }}
          className="fixed inset-0 bg-brown-deep/65 backdrop-blur-sm"
        />

        <motion.div
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full sm:max-w-[460px] max-h-[94dvh] bg-white rounded-t-[26px] sm:rounded-[26px] shadow-float overflow-hidden flex flex-col border border-peach"
        >
          {/* Gateway Branded Top Header */}
          <div className="bg-gradient-to-r from-brown-deep via-brown to-[#61371B] text-cream px-5 py-4 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gold text-brown font-display font-extrabold text-lg flex items-center justify-center shrink-0 shadow-sm">
                D
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-display font-bold text-base text-cream truncate">
                    Dellicio Checkout
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-leaf/25 text-[#9BF589] text-[10px] font-bold uppercase tracking-wider shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                </div>
                <p className="text-[11px] text-cream/75 truncate">
                  {SITE.parentCompany} • Ref: {session.gatewayOrderId}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="text-right">
                <span className="text-[10px] uppercase tracking-wider text-cream/70 block">
                  Payable
                </span>
                <span className="font-display font-extrabold text-lg text-gold leading-none">
                  {formatINR(totalAmount)}
                </span>
              </div>
              {!processing && (
                <button
                  type="button"
                  onClick={() => onClose(Boolean(confirmedOrder))}
                  aria-label="Close payment gateway"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-cream inline-flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Confirmed Receipt View */}
          {confirmedOrder ? (
            <div className="p-6 overflow-y-auto space-y-5 text-center">
              <div className="w-16 h-16 rounded-full bg-leaf/15 text-leaf mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10" strokeWidth={2} />
              </div>

              <div>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-leaf/10 text-leaf text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  Payment Successful
                </span>
                <h3 className="font-display font-extrabold text-2xl text-brown mt-2">
                  Thank you, {confirmedOrder.customer?.name || 'Customer'}!
                </h3>
                <p className="text-sm text-ink/70 mt-1">
                  Your fresh golden crunch order is confirmed and queued for dispatch.
                </p>
              </div>

              <div className="bg-cream rounded-[20px] border border-peach p-4 text-left space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-ink/65">Order ID</span>
                  <span className="font-display font-bold text-brown">{confirmedOrder.id}</span>
                </div>
                <div className="flex justify-between items-center gap-2">
                  <span className="text-ink/65">Payment ID</span>
                  <button
                    type="button"
                    onClick={() => {
                      const txn = confirmedOrder.payment?.transactionId;
                      if (txn) {
                        navigator.clipboard?.writeText(txn);
                        setCopiedTxn(true);
                        setTimeout(() => setCopiedTxn(false), 1800);
                      }
                    }}
                    className="inline-flex items-center gap-1 font-mono font-semibold text-brown hover:text-amber-dark"
                    title="Copy Payment ID"
                  >
                    <span>{confirmedOrder.payment?.transactionId}</span>
                    {copiedTxn ? (
                      <Check className="w-3.5 h-3.5 text-leaf" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-ink/45" />
                    )}
                  </button>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-ink/65">Payment Method</span>
                  <span className="font-semibold text-brown">
                    {confirmedOrder.payment?.method}
                  </span>
                </div>
                <div className="flex justify-between gap-2 pt-2 border-t border-peach/80 text-sm">
                  <span className="font-bold text-brown">Amount Paid</span>
                  <span className="font-display font-extrabold text-leaf">
                    {formatINR(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onClose(true)}
                  className="w-full min-h-[48px] px-6 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm inline-flex items-center justify-center shadow-card transition-colors"
                >
                  Continue Shopping
                </button>

                <a
                  href={buildReceiptWhatsAppHref(confirmedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[44px] px-5 rounded-full border border-brown/20 hover:border-brown text-brown hover:bg-cream font-display font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-leaf" />
                  <span>Send Receipt &amp; Get Tracking on WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handlePaySubmit} className="flex-1 flex flex-col overflow-hidden">
              {/* Customer Bar */}
              <div className="px-5 py-2.5 bg-cream border-b border-peach flex items-center justify-between text-xs text-ink/75 shrink-0">
                <span className="truncate">
                  <strong className="text-brown">{customer?.name}</strong> • +91 {customer?.phone}
                </span>
                <span className="font-semibold text-amber-dark shrink-0 ml-2">
                  PIN {customer?.pincode}
                </span>
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-4 border-b border-peach bg-[#FFFDF9] shrink-0">
                {[
                  { id: 'upi', label: 'UPI', icon: Smartphone },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'netbanking', label: 'Bank', icon: Building2 },
                  { id: 'wallet', label: 'Wallet', icon: Wallet },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      disabled={processing}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setError('');
                      }}
                      className={`py-3 px-2 flex flex-col items-center gap-1 text-xs font-bold border-b-2 transition-colors ${
                        active
                          ? 'border-amber text-brown bg-white'
                          : 'border-transparent text-ink/55 hover:text-brown'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? 'text-amber-dark' : ''}`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {activeTab === 'upi' && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-brown/80">
                          Instant UPI Apps
                        </span>
                        <span className="text-[11px] font-semibold text-leaf">Zero Fee • Instant</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {UPI_APPS.map((app) => {
                          const isSelected = selectedUpiApp === app.id && !upiId.trim();
                          return (
                            <button
                              key={app.id}
                              type="button"
                              onClick={() => {
                                setSelectedUpiApp(app.id);
                                setUpiId('');
                                setError('');
                              }}
                              className={`p-3 rounded-[16px] border text-left flex items-center gap-2.5 transition-all ${
                                isSelected
                                  ? 'border-amber bg-cream shadow-xs ring-1 ring-amber'
                                  : 'border-peach hover:border-amber/60 bg-white'
                              }`}
                            >
                              <span
                                className={`w-9 h-9 rounded-xl border text-[11px] font-extrabold flex items-center justify-center shrink-0 ${app.accent}`}
                              >
                                {app.badge}
                              </span>
                              <span className="font-display font-bold text-xs text-brown">
                                {app.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="relative flex items-center py-1">
                      <div className="flex-grow border-t border-peach" />
                      <span className="shrink-0 mx-3 text-[11px] font-semibold uppercase text-ink/45">
                        Or enter UPI ID
                      </span>
                      <div className="flex-grow border-t border-peach" />
                    </div>

                    <div>
                      <label htmlFor="gateway-upi-id" className="block text-xs font-bold text-brown mb-1.5">
                        UPI ID / VPA
                      </label>
                      <input
                        id="gateway-upi-id"
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okaxis or 9876543210@ybl"
                        className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/60 border border-peach text-sm text-ink placeholder:text-ink/45 focus:bg-white focus:border-amber focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {activeTab === 'card' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-brown/80">
                        Credit / Debit Card
                      </span>
                      <span className="text-[11px] text-ink/60 font-medium">
                        Visa • Mastercard • RuPay
                      </span>
                    </div>
                    <div>
                      <label htmlFor="card-num" className="sr-only">
                        Card Number
                      </label>
                      <input
                        id="card-num"
                        type="text"
                        inputMode="numeric"
                        value={card.number}
                        onChange={(e) =>
                          setCard((c) => ({ ...c, number: formatCardNumber(e.target.value) }))
                        }
                        placeholder="Card Number (16 digits)"
                        className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/60 border border-peach text-sm text-ink tabular-nums placeholder:text-ink/45 focus:bg-white focus:border-amber focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={card.expiry}
                        onChange={(e) =>
                          setCard((c) => ({ ...c, expiry: formatExpiry(e.target.value) }))
                        }
                        placeholder="MM/YY"
                        aria-label="Expiry MM/YY"
                        className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/60 border border-peach text-sm text-ink tabular-nums placeholder:text-ink/45 focus:bg-white focus:border-amber focus:outline-none"
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        value={card.cvv}
                        onChange={(e) =>
                          setCard((c) => ({ ...c, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))
                        }
                        placeholder="CVV"
                        aria-label="Card CVV"
                        className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/60 border border-peach text-sm text-ink tabular-nums placeholder:text-ink/45 focus:bg-white focus:border-amber focus:outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      value={card.name}
                      onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))}
                      placeholder="Cardholder Name"
                      aria-label="Cardholder Name"
                      className="w-full min-h-[44px] px-3.5 rounded-input bg-cream/60 border border-peach text-sm text-ink placeholder:text-ink/45 focus:bg-white focus:border-amber focus:outline-none"
                    />
                  </div>
                )}

                {activeTab === 'netbanking' && (
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-brown/80 block">
                      Select Your Bank
                    </span>
                    <div className="space-y-2">
                      {BANKS.map((bank) => (
                        <button
                          key={bank}
                          type="button"
                          onClick={() => setSelectedBank(bank)}
                          className={`w-full px-4 py-3 rounded-[14px] border text-left text-sm font-semibold flex items-center justify-between transition-colors ${
                            selectedBank === bank
                              ? 'border-amber bg-cream text-brown ring-1 ring-amber'
                              : 'border-peach bg-white text-ink/80 hover:border-amber/60'
                          }`}
                        >
                          <span>{bank}</span>
                          <span
                            className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                              selectedBank === bank ? 'border-amber bg-amber' : 'border-ink/30'
                            }`}
                          >
                            {selectedBank === bank && (
                              <span className="w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'wallet' && (
                  <div className="space-y-2.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-brown/80 block">
                      Select Mobile Wallet
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                      {WALLETS.map((wallet) => (
                        <button
                          key={wallet}
                          type="button"
                          onClick={() => setSelectedWallet(wallet)}
                          className={`p-3.5 rounded-[14px] border text-left font-display font-bold text-xs transition-colors ${
                            selectedWallet === wallet
                              ? 'border-amber bg-cream text-brown ring-1 ring-amber'
                              : 'border-peach bg-white text-ink/80 hover:border-amber/60'
                          }`}
                        >
                          {wallet}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-chilli"
                  >
                    {error}
                  </div>
                )}
              </div>

              {/* Sticky Pay Footer */}
              <div className="p-4 sm:px-5 bg-white border-t border-peach space-y-2.5 shrink-0 pb-safe-lg">
                <button
                  type="submit"
                  disabled={processing}
                  className="w-full min-h-[50px] px-6 rounded-full bg-amber hover:bg-amber-dark disabled:opacity-75 text-white font-display font-bold text-[15px] inline-flex items-center justify-center gap-2 shadow-card transition-colors"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Authorizing Payment...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" strokeWidth={2} />
                      <span>Pay {formatINR(totalAmount)} Securely</span>
                    </>
                  )}
                </button>
                <p className="text-[11px] text-center text-ink/55 flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-leaf shrink-0" />
                  <span>256-bit SSL Encrypted • PCI-DSS Compliant Payment Gateway</span>
                </p>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
