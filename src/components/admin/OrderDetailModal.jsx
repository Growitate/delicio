import { useState, useEffect } from 'react';
import {
  X,
  User,
  Phone,
  MapPin,
  Package,
  Clock,
  MessageCircle,
  Trash2,
  Save,
  CreditCard,
  Copy,
  Check,
} from 'lucide-react';
import { ORDER_STATUSES, ORDER_STATUS_STYLES } from '../../config/adminConfig';
import { formatINR, resolveProductImage } from '../../data/products';

function formatDateTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function OrderDetailModal({ order, onClose, onUpdateOrder, onDeleteOrder }) {
  const [status, setStatus] = useState(order?.status || 'Pending');
  const [notes, setNotes] = useState(order?.notes || '');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copiedField, setCopiedField] = useState('');

  const handleCopy = (label, value) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1600);
  };

  useEffect(() => {
    if (order) {
      setStatus(order.status || 'Pending');
      setNotes(order.notes || '');
      setConfirmDelete(false);
    }
  }, [order]);

  if (!order) return null;

  const cleanPhone = (order.customer?.phone || '').replace(/[^0-9]/g, '');
  const waHref = cleanPhone
    ? `https://wa.me/${cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone}?text=${encodeURIComponent(
        `Hello ${order.customer?.name || ''}, regarding your Dellicio order ${order.id} (Total: ${formatINR(order.total)}).`
      )}`
    : null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onUpdateOrder(order.id, { status, notes });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await onDeleteOrder(order.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-brown/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-detail-title"
    >
      <div className="w-full max-w-2xl max-h-[94dvh] sm:max-h-[92dvh] bg-cream rounded-t-[26px] sm:rounded-[26px] border border-peach shadow-float flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-peach flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                id="order-detail-title"
                className="font-display font-extrabold text-xl text-brown"
              >
                Order {order.id}
              </h2>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                  ORDER_STATUS_STYLES[status] || ORDER_STATUS_STYLES.Pending
                }`}
              >
                {status}
              </span>
              {order.payment?.status === 'Paid' && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-leaf text-white">
                  PAID • {order.payment.method || 'Online'}
                </span>
              )}
            </div>
            <p className="text-xs text-ink/60 mt-1 flex items-center gap-1.5 flex-wrap">
              <Clock className="w-3.5 h-3.5" />
              <span>
                {formatDateTime(order.createdAt)} · {order.source || 'Storefront'}
                {order.payment?.transactionId ? ` · Txn: ${order.payment.transactionId}` : ''}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order details"
            className="w-10 h-10 rounded-full hover:bg-peach/60 text-brown inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* Customer & Delivery Card */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-amber-dark">
                Customer &amp; Delivery Details
              </h3>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-full bg-leaf-light text-leaf hover:bg-leaf hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Message on WhatsApp</span>
                </a>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-brown/60 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] uppercase font-bold text-ink/50 block">Name</span>
                  <span className="font-semibold text-brown">
                    {order.customer?.name || 'WhatsApp Customer'}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-brown/60 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] uppercase font-bold text-ink/50 block">Phone</span>
                  <span className="font-semibold text-brown tabular-nums">
                    {order.customer?.phone || 'Not provided'}
                  </span>
                </div>
              </div>
              <div className="sm:col-span-2 flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-brown/60 mt-0.5 shrink-0" />
                <div>
                  <span className="text-[11px] uppercase font-bold text-ink/50 block">
                    Delivery Address &amp; Pincode
                  </span>
                  <span className="text-ink/85">
                    {order.customer?.address || 'Confirmed via WhatsApp'}
                    {order.customer?.pincode ? ` — PIN: ${order.customer.pincode}` : ''}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment & Razorpay Gateway Card */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-amber-dark flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5" />
                <span>Payment &amp; Gateway Reference</span>
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  order.payment?.status === 'Paid'
                    ? 'bg-leaf text-white'
                    : 'bg-cream border border-peach text-brown'
                }`}
              >
                {order.payment?.status || 'Pay on Confirmation'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-[11px] uppercase font-bold text-ink/50 block">
                  Gateway / Channel
                </span>
                <span className="font-semibold text-brown">
                  {[order.payment?.provider, order.payment?.method]
                    .filter(Boolean)
                    .join(' • ') || order.source || 'WhatsApp / Direct'}
                </span>
              </div>

              {order.payment?.paidAt && (
                <div>
                  <span className="text-[11px] uppercase font-bold text-ink/50 block">
                    Paid Timestamp
                  </span>
                  <span className="font-semibold text-brown">
                    {formatDateTime(order.payment.paidAt)}
                  </span>
                </div>
              )}

              {order.payment?.transactionId && (
                <div>
                  <span className="text-[11px] uppercase font-bold text-ink/50 block">
                    Payment ID
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('payId', order.payment.transactionId)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brown hover:text-amber-dark"
                  >
                    <span>{order.payment.transactionId}</span>
                    {copiedField === 'payId' ? (
                      <Check className="w-3.5 h-3.5 text-leaf" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-ink/45" />
                    )}
                  </button>
                </div>
              )}

              {order.payment?.gatewayOrderId && (
                <div>
                  <span className="text-[11px] uppercase font-bold text-ink/50 block">
                    Gateway Order ID
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('ordId', order.payment.gatewayOrderId)}
                    className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-brown hover:text-amber-dark"
                  >
                    <span>{order.payment.gatewayOrderId}</span>
                    {copiedField === 'ordId' ? (
                      <Check className="w-3.5 h-3.5 text-leaf" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-ink/45" />
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Itemized Breakdown */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-amber-dark flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" />
              <span>Ordered Items ({order.items?.length || 0})</span>
            </h3>

            <ul className="divide-y divide-peach/60">
              {(order.items || []).map((item, idx) => (
                <li key={`${item.productId || item.name}-${idx}`} className="py-3 flex items-center gap-3.5">
                  <div className="w-12 h-14 rounded-xl bg-cream border border-peach p-1 flex items-center justify-center shrink-0">
                    <img
                      src={resolveProductImage(item.image)}
                      alt={item.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-display font-bold text-sm text-brown truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-ink/60">
                      {item.flavour ? `${item.flavour} · ` : ''}
                      {item.weight ? `${item.weight} · ` : ''}
                      Qty: <strong className="text-brown">{item.quantity}</strong> ×{' '}
                      {formatINR(item.offerPrice)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display font-extrabold text-sm text-brown tabular-nums">
                      {formatINR(item.lineTotal ?? item.offerPrice * item.quantity)}
                    </div>
                    {item.mrp > item.offerPrice && (
                      <div className="text-[11px] text-ink/45 line-through tabular-nums">
                        {formatINR(item.mrp * item.quantity)}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            <div className="pt-3 border-t border-peach space-y-1.5 text-sm">
              <div className="flex justify-between text-ink/70">
                <span>MRP Subtotal</span>
                <span className="tabular-nums">{formatINR(order.mrpSubtotal || order.total)}</span>
              </div>
              <div className="flex justify-between text-leaf font-semibold">
                <span>
                  {order.mrpSubtotal > 0 && order.discountTotal > 0
                    ? `${Math.round((order.discountTotal / order.mrpSubtotal) * 100)}% Offer Savings`
                    : '5% Offer Savings'}
                </span>
                <span className="tabular-nums">-{formatINR(order.discountTotal || 0)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-peach/80">
                <span className="font-display font-bold text-brown">Order Total</span>
                <span className="font-display font-extrabold text-xl text-brown tabular-nums">
                  {formatINR(order.total || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Status & Admin Notes */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                  Order Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 rounded-input bg-cream/70 border border-peach text-sm font-semibold text-brown focus:bg-white focus:border-amber focus:outline-none"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1.5">
                Internal Order Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add dispatch reference, payment confirmation, or customer instructions..."
                className="w-full p-3 rounded-input bg-cream/70 border border-peach text-sm focus:bg-white focus:border-amber focus:outline-none resize-none"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 pt-3.5 pb-safe-lg bg-white border-t border-peach flex flex-wrap items-center justify-between gap-3 shrink-0">
          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-chilli">Delete permanently?</span>
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-2 rounded-full bg-chilli text-white text-xs font-bold"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-3 py-2 rounded-full border border-peach text-xs font-semibold text-brown"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[40px] px-4 rounded-full text-chilli hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Order</span>
            </button>
          )}

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 rounded-full border border-brown/25 text-brown text-sm font-display font-bold hover:bg-peach/50"
            >
              Close
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="min-h-[42px] px-6 rounded-full bg-amber hover:bg-amber-dark text-white text-sm font-display font-bold inline-flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Updates'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
