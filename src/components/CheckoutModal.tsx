import { type FormEvent, useState } from 'react';
import { CheckIcon, CloseIcon } from '@/components/Icons';
import { placeOrder } from '@/core/api';
import { formatCurrency } from '@/core/format';
import type { CartSnapshot, OrderRecord } from '@/core/types';

interface CheckoutModalProps {
  open: boolean;
  cart: CartSnapshot | null;
  onClose: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

export function CheckoutModal({
  open,
  cart,
  onClose,
  onOrderConfirmed,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [idempotencyKey] = useState(() => `veral-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`);

  if (!open) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const { order } = await placeOrder(
        {
          customerName,
          customerEmail,
          shippingAddress,
          city,
          country,
          postalCode,
          notes,
        },
        idempotencyKey,
      );
      setConfirmedOrder(order);
      onOrderConfirmed(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setSubmitting(false);
    }
  }

  function handleResetClose() {
    setConfirmedOrder(null);
    setError(null);
    onClose();
  }

  return (
    <div
      className="veral-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
      onClick={handleResetClose}
    >
      <div
        className="veral-modal-enter relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#C6A15B]/45 bg-[#F6F2EA] p-7 shadow-2xl sm:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleResetClose}
          aria-label="Close checkout"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center border border-[#C9BEA8] bg-[#FFFFFF] text-[#0D281E] hover:bg-[#0D281E] hover:text-[#DFC285]"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        {confirmedOrder ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#0D281E] text-[#DFC285]">
              <CheckIcon className="h-7 w-7" />
            </div>
            <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#8C6D32]">
              Reservation Confirmed
            </p>
            <h2 className="mt-2 font-serif text-4xl text-[#0D281E]">
              Thank you, {confirmedOrder.customerName}
            </h2>
            <p className="mt-3 text-sm text-[#5A655E]">
              Our Geneva concierge has logged your order and reserved your pieces in the vault.
            </p>

            <div className="mx-auto mt-6 max-w-md border border-[#DDD3BF] bg-[#FFFFFF] p-5 text-left text-sm">
              <div className="flex justify-between border-b border-[#EFE9DC] pb-3">
                <span className="text-xs uppercase tracking-[0.14em] text-[#6B756F]">Order Reference</span>
                <span className="font-mono font-semibold text-[#0D281E]">{confirmedOrder.orderNumber}</span>
              </div>
              <ul className="my-3 space-y-2 text-xs text-[#3E4A43]">
                {confirmedOrder.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>
                      {item.productName} x {item.quantity}
                    </span>
                    <span>{formatCurrency(item.lineTotalCents)}</span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between border-t border-[#EFE9DC] pt-3 font-serif text-xl text-[#0D281E]">
                <span>Total</span>
                <span>{formatCurrency(confirmedOrder.totalCents)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetClose}
              className="mt-7 bg-[#0D281E] px-8 py-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#DFC285] hover:bg-[#1B4332]"
            >
              Return to Maison
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#8C6D32]">
                Insured Dispatch
              </p>
              <h2 className="mt-1 font-serif text-3xl text-[#0D281E]">Complete Reservation</h2>
              <p className="mt-1 text-xs text-[#5A655E]">
                Total due: <strong className="text-[#0D281E]">{formatCurrency(cart?.totalCents ?? 0)}</strong> ({cart?.itemCount ?? 0} piece(s))
              </p>
            </div>

            {error && (
              <div className="border border-[#9E3A33]/40 bg-[#FDF3F2] px-4 py-2.5 text-xs text-[#7B2721]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                  Full Name
                </label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Elena Hartono"
                  className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="elena@example.com"
                  className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                Delivery Address
              </label>
              <input
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street address, suite, or residence"
                className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                  City
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                  Country
                </label>
                <input
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                  Postal Code
                </label>
                <input
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium tracking-[0.16em] uppercase text-[#5A655E]">
                Engraving or Concierge Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gift card message, preferred delivery window, or sizing note"
                className="w-full border border-[#C9BEA8] bg-[#FFFFFF] px-3.5 py-2.5 text-sm focus:border-[#1B4332] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0D281E] py-3.5 text-xs font-semibold tracking-[0.22em] uppercase text-[#DFC285] transition-colors hover:bg-[#1B4332] disabled:opacity-50"
            >
              {submitting ? 'Confirming Reservation...' : 'Confirm Order Reservation'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
