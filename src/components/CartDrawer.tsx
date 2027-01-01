import { CloseIcon, MinusIcon, PlusIcon, ShieldIcon } from '@/components/Icons';
import { formatCurrency } from '@/core/format';
import type { CartSnapshot } from '@/core/types';

interface CartDrawerProps {
  open: boolean;
  cart: CartSnapshot | null;
  busyItemId: number | null;
  onClose: () => void;
  onUpdateQty: (itemId: number, quantity: number) => void;
  onRemoveItem: (itemId: number) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  cart,
  busyItemId,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const items = cart?.items ?? [];
  const subtotal = cart?.subtotalCents ?? 0;
  const insurance = cart?.insuranceCents ?? 0;
  const total = cart?.totalCents ?? 0;

  return (
    <div
      className="veral-backdrop-enter fixed inset-0 z-50 flex justify-end bg-[#081C15]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-[#C6A15B]/40 bg-[#F6F2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DDD3BF] bg-[#081C15] px-6 py-5 text-[#F4EFE4]">
          <div>
            <h2 className="font-serif text-2xl tracking-wide text-[#DFC285]">Your Bag</h2>
            <p className="text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
              {cart?.itemCount ?? 0} {cart?.itemCount === 1 ? 'Creation' : 'Creations'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#C6A15B]/35 text-[#F4EFE4] transition-colors hover:bg-[#1B4332]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className={items.length === 0 ? 'flex-1 overflow-y-auto px-6 py-5' : 'max-h-[60vh] overflow-y-auto px-6 py-5'}>
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-3xl text-[#0D281E]">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm leading-6 text-[#5A655E]">
                Explore our certified emerald and 18k yellow gold creations to begin your collection.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 border border-[#0D281E] px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase text-[#0D281E] hover:bg-[#0D281E] hover:text-[#DFC285]"
              >
                Continue Browsing
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const disabled = busyItemId === item.id;
                return (
                  <li
                    key={item.id}
                    className="flex gap-4 border border-[#DDD3BF] bg-[#FFFFFF] p-3.5"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-20 w-20 shrink-0 object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-serif text-lg leading-tight text-[#0D281E]">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[11px] uppercase tracking-wider text-[#848D87] hover:text-[#7B2721]"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-1 text-[11px] text-[#5A655E]">
                        {item.metal} / Size: {item.ringSize}
                      </p>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="inline-flex items-center border border-[#C9BEA8]">
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="px-2 py-1.5 text-[#0D281E] hover:bg-[#EFE9DC] disabled:opacity-40"
                          >
                            <MinusIcon />
                          </button>
                          <span className="min-w-7 text-center text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={disabled || item.quantity >= item.stockQty}
                            onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="px-2 py-1.5 text-[#0D281E] hover:bg-[#EFE9DC] disabled:opacity-40"
                          >
                            <PlusIcon />
                          </button>
                        </div>
                        <span className="font-serif text-xl text-[#0D281E]">
                          {formatCurrency(item.lineTotalCents)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#DDD3BF] bg-[#FFFFFF] p-6">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5A655E]">
                <dt>Subtotal</dt>
                <dd>{formatCurrency(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#5A655E]">
                <dt>Armored Insured Courier</dt>
                <dd>{insurance === 0 ? 'Complimentary' : formatCurrency(insurance)}</dd>
              </div>
              <div className="flex justify-between border-t border-[#EFE9DC] pt-3 font-serif text-2xl text-[#0D281E]">
                <dt>Total</dt>
                <dd>{formatCurrency(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-5 w-full bg-[#0D281E] py-3.5 text-xs font-semibold tracking-[0.22em] uppercase text-[#DFC285] transition-colors hover:bg-[#1B4332]"
            >
              Proceed to Checkout
            </button>

            <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-[#5A655E]">
              <ShieldIcon className="h-3.5 w-3.5 text-[#8C6D32]" />
              <span>Sealed presentation box with GIA/SSEF certificate</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
