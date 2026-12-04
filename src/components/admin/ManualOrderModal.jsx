import { useState, useEffect } from 'react';
import { X, Plus, Trash2, ClipboardList } from 'lucide-react';
import { ORDER_STATUSES } from '../../config/adminConfig';
import { formatINR, getDefaultPack } from '../../data/products';

export function ManualOrderModal({ isOpen, products, onClose, onCreateOrder }) {
  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    address: '',
    pincode: '',
  });
  const [status, setStatus] = useState('Confirmed');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setCustomer({ name: '', phone: '', address: '', pincode: '' });
    setStatus('Confirmed');
    setNotes('');
    if (products.length > 0) {
      setLines([{ productId: products[0].id, quantity: 1 }]);
    } else {
      setLines([]);
    }
  }, [isOpen, products]);

  if (!isOpen) return null;

  const computedItems = lines
    .map((line) => {
      const prod = products.find((p) => p.id === line.productId);
      if (!prod) return null;
      const pack = getDefaultPack(prod);
      const qty = Math.max(1, Number(line.quantity) || 1);
      return {
        productId: prod.id,
        name: prod.name,
        shortName: prod.shortName,
        flavour: prod.flavour,
        weight: pack.weight || '',
        quantity: qty,
        mrp: pack.mrp,
        offerPrice: pack.offerPrice,
        image: prod.images?.[0]?.rawSrc || prod.images?.[0]?.src || '',
        lineTotal: pack.offerPrice * qty,
      };
    })
    .filter(Boolean);

  const orderTotal = computedItems.reduce((sum, i) => sum + i.lineTotal, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customer.name.trim()) {
      setError('Customer name is required.');
      return;
    }
    if (computedItems.length === 0) {
      setError('Select at least one product.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await onCreateOrder({
        source: 'Manual / Phone Order',
        status,
        customer,
        items: computedItems,
        notes,
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Failed to log order.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-brown/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="manual-order-title"
    >
      <div className="w-full max-w-xl max-h-[94dvh] sm:max-h-[92dvh] bg-cream rounded-t-[26px] sm:rounded-[26px] border border-peach shadow-float flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-white border-b border-peach flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-2xl bg-peach text-brown flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </span>
            <div>
              <h2 id="manual-order-title" className="font-display font-extrabold text-lg text-brown">
                Log Manual Order
              </h2>
              <p className="text-xs text-ink/60">Record a direct WhatsApp or phone order</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-peach/60 text-brown inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 pb-safe-lg space-y-5">
          {error && (
            <div className="rounded-input bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-chilli">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={customer.name}
                onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))}
                placeholder="Full name"
                className="w-full min-h-[42px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={customer.phone}
                onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))}
                placeholder="10-digit mobile"
                className="w-full min-h-[42px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1">
                Delivery Address
              </label>
              <input
                type="text"
                value={customer.address}
                onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                placeholder="Street, Landmark, City, State"
                className="w-full min-h-[42px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1">
                Pincode
              </label>
              <input
                type="text"
                maxLength={6}
                value={customer.pincode}
                onChange={(e) => setCustomer((c) => ({ ...c, pincode: e.target.value }))}
                placeholder="6-digit PIN"
                className="w-full min-h-[42px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-input bg-white border border-peach text-sm font-semibold text-brown focus:border-amber focus:outline-none"
              >
                {ORDER_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Line Items */}
          <div className="bg-white rounded-[20px] border border-peach p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-amber-dark">
                Order Items
              </span>
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setLines((prev) => [...prev, { productId: products[0].id, quantity: 1 }])
                  }
                  className="text-xs font-bold text-brown hover:text-amber-dark inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Row</span>
                </button>
              )}
            </div>

            {lines.map((line, idx) => (
              <div key={idx} className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2">
                <select
                  value={line.productId}
                  onChange={(e) =>
                    setLines((prev) =>
                      prev.map((l, i) => (i === idx ? { ...l, productId: e.target.value } : l))
                    )
                  }
                  className="flex-1 min-w-0 min-h-[42px] px-3 rounded-input bg-cream/70 border border-peach text-xs font-semibold text-brown focus:border-amber focus:outline-none"
                >
                  {products.map((p) => {
                    const pack = getDefaultPack(p);
                    return (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatINR(pack.offerPrice)}
                      </option>
                    );
                  })}
                </select>
                <div className="flex items-center justify-between xs:justify-end gap-2">
                  <span className="xs:hidden text-xs font-bold text-brown/70">Qty:</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="99"
                      value={line.quantity}
                      onChange={(e) =>
                        setLines((prev) =>
                          prev.map((l, i) =>
                            i === idx ? { ...l, quantity: Math.max(1, Number(e.target.value) || 1) } : l
                          )
                        )
                      }
                      className="w-20 xs:w-16 min-h-[42px] px-2.5 rounded-input bg-cream/70 border border-peach text-xs font-bold text-center tabular-nums focus:border-amber focus:outline-none"
                    />
                    {lines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove row"
                        className="w-10 h-10 rounded-full text-ink/45 hover:text-chilli hover:bg-red-50 inline-flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-2.5 border-t border-peach flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-[0.07em] text-brown/75">
                Estimated Total (10% Off Applied)
              </span>
              <span className="font-display font-extrabold text-lg text-brown tabular-nums">
                {formatINR(orderTotal)}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-[0.07em] text-brown/80 mb-1">
              Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Paid via UPI / Express dispatch requested"
              className="w-full min-h-[42px] px-3.5 rounded-input bg-white border border-peach text-sm focus:border-amber focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-5 rounded-full border border-brown/25 text-brown font-display font-bold text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[42px] px-6 rounded-full bg-amber hover:bg-amber-dark text-white font-display font-bold text-sm shadow-sm disabled:opacity-50"
            >
              {saving ? 'Logging...' : 'Save Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
