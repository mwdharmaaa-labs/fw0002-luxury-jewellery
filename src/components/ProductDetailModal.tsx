import { useEffect, useMemo, useState } from 'react';
import { ChevronDownIcon, CloseIcon, ShieldIcon } from '@/components/Icons';
import { getCaratOptions } from '@/core/carat';
import { formatCurrency } from '@/core/format';
import type { Product } from '@/core/types';

interface ProductDetailModalProps {
  product: Product | null;
  related: Product[];
  loading: boolean;
  onClose: () => void;
  onSelectRelated: (slug: string) => void;
  onAddToCart: (product: Product, variant: string) => void;
  isAdding: boolean;
}

const RING_SIZES = ['50 (US 5.25)', '52 (US 6)', '54 (US 6.75)', '56 (US 7.5)', '58 (US 8.25)'];

export function ProductDetailModal({
  product,
  related,
  loading,
  onClose,
  onSelectRelated,
  onAddToCart,
  isAdding,
}: ProductDetailModalProps) {
  const [size, setSize] = useState('Standard');
  const [caratIndex, setCaratIndex] = useState(1);

  const caratOptions = useMemo(() => (product ? getCaratOptions(product) : []), [product]);
  const activeCarat = caratOptions[caratIndex] ?? caratOptions[0];
  const displayPriceCents = activeCarat ? activeCarat.priceCents : product?.priceCents ?? 0;

  useEffect(() => {
    if (!product) return;
    setSize(product.categorySlug === 'rings' ? '52 (US 6)' : 'Standard');
    setCaratIndex(product.categorySlug === 'rings' ? 1 : 0);
  }, [product]);

  if (!product && !loading) return null;

  return (
    <div
      className="veral-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-[#081C15]/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={product ? product.name : 'Loading piece details'}
      onClick={onClose}
    >
      <div
        className="veral-modal-enter relative max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-[#C6A15B]/45 bg-[#F6F2EA] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close details dialog"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center border border-[#C9BEA8] bg-[#FFFFFF]/90 text-[#0D281E] transition-colors hover:bg-[#0D281E] hover:text-[#DFC285]"
        >
          <CloseIcon className="h-4 w-4" />
        </button>

        {loading || !product ? (
          <div className="p-16 text-center font-serif text-2xl text-[#0D281E]">
            Retrieving vault dossier...
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="overflow-hidden bg-[#0D281E]">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="veral-image-enter h-full min-h-[340px] w-full object-cover"
                />
              </div>

              <div className="flex flex-col p-7 sm:p-9">
                <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#8C6D32]">
                  {product.collectionName} / {product.sku}
                </p>
                <h2 className="mt-2 font-serif text-4xl leading-tight text-[#0D281E]">
                  {product.name}
                </h2>
                <p
                  data-testid="detail-price"
                  className="mt-3 font-serif text-3xl text-[#1B4332] transition-all duration-200"
                >
                  {formatCurrency(displayPriceCents)}
                </p>

                <p className="mt-4 text-sm leading-7 text-[#3E4A43]">{product.description}</p>

                {caratOptions.length > 1 && (
                  <div className="mt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#5A655E]">
                        Carat Weight
                      </span>
                      <span className="text-[11px] text-[#8C6D32]">{activeCarat?.note}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {caratOptions.map((option, idx) => {
                        const selected = idx === caratIndex;
                        return (
                          <button
                            key={option.label}
                            type="button"
                            data-testid={`carat-tier-${idx}`}
                            onClick={() => setCaratIndex(idx)}
                            className={`border px-2.5 py-2 text-center transition-colors ${
                              selected
                                ? 'border-[#0D281E] bg-[#0D281E] text-[#DFC285]'
                                : 'border-[#C9BEA8] bg-[#FFFFFF] text-[#0D281E] hover:border-[#1B4332]'
                            }`}
                          >
                            <span className="block text-xs font-semibold">{option.label}</span>
                            <span
                              className={`block text-[10px] ${
                                selected ? 'text-[#C8D4CC]' : 'text-[#6B756F]'
                              }`}
                            >
                              {formatCurrency(option.priceCents)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <dl className="mt-5 space-y-2 border-y border-[#DDD3BF] py-4 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="tracking-[0.14em] uppercase text-[#6B756F]">Metal</dt>
                    <dd className="font-medium text-[#0D281E]">{product.metal}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="tracking-[0.14em] uppercase text-[#6B756F]">Gemstone</dt>
                    <dd className="font-medium text-[#0D281E]">
                      {product.gemstone} ({activeCarat?.label ?? product.carat})
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="tracking-[0.14em] uppercase text-[#6B756F]">Certificate</dt>
                    <dd className="font-mono font-medium text-[#8C6D32]">{product.certificateId}</dd>
                  </div>
                </dl>

                {product.categorySlug === 'rings' && (
                  <div className="mt-4">
                    <label
                      htmlFor="ring-size-select"
                      className="mb-1.5 block text-[11px] font-medium tracking-[0.18em] uppercase text-[#5A655E]"
                    >
                      Ring Size
                    </label>
                    <div className="relative">
                      <select
                        id="ring-size-select"
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                        className="w-full appearance-none border border-[#C9BEA8] bg-[#FFFFFF] py-2.5 pl-3.5 pr-10 text-sm text-[#0D281E] focus:border-[#1B4332] focus:outline-none"
                      >
                        {RING_SIZES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C6D32]" />
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  disabled={product.stockQty <= 0 || isAdding}
                  onClick={() =>
                    onAddToCart(
                      product,
                      caratOptions.length > 1 && activeCarat
                        ? `${size} / ${activeCarat.label}`
                        : size,
                    )
                  }
                  className="mt-5 w-full bg-[#0D281E] py-3.5 text-xs font-semibold tracking-[0.22em] uppercase text-[#DFC285] transition-colors hover:bg-[#1B4332] disabled:opacity-45"
                >
                  {product.stockQty <= 0
                    ? 'Currently Reserved'
                    : isAdding
                      ? 'Adding to Bag...'
                      : `Add to Bag (${formatCurrency(displayPriceCents)})`}
                </button>

                <div className="mt-4 flex items-center gap-2 text-[11px] text-[#5A655E]">
                  <ShieldIcon className="h-4 w-4 shrink-0 text-[#8C6D32]" />
                  <span>Complimentary insured armored courier on orders over $5,000.</span>
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <div className="border-t border-[#DDD3BF] bg-[#EFE9DC]/65 px-7 py-6 sm:px-9">
                <p className="mb-4 text-[11px] font-medium tracking-[0.22em] uppercase text-[#8C6D32]">
                  Companion Creations
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {related.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectRelated(item.slug)}
                      className="flex items-center gap-3 border border-[#DDD3BF] bg-[#FFFFFF] p-2.5 text-left transition-colors hover:border-[#C6A15B]"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-14 w-14 shrink-0 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-serif text-lg text-[#0D281E]">{item.name}</p>
                        <p className="text-xs text-[#8C6D32]">{formatCurrency(item.priceCents)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
