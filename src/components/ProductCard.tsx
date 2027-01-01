import { formatCurrency } from '@/core/format';
import type { Product } from '@/core/types';

interface ProductCardProps {
  product: Product;
  onQuickView: (slug: string) => void;
  onAddToCart: (product: Product) => void;
  isAdding: boolean;
}

export function ProductCard({
  product,
  onQuickView,
  onAddToCart,
  isAdding,
}: ProductCardProps) {
  const soldOut = product.stockQty <= 0;

  return (
    <article className="luxury-grid-card flex h-full flex-col overflow-hidden border border-[#DDD3BF] bg-[#FFFFFF]">
      <button
        type="button"
        onClick={() => onQuickView(product.slug)}
        className="group relative aspect-square w-full overflow-hidden bg-[#0D281E] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C6A15B]"
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute left-3.5 top-3.5 border border-[#C6A15B]/60 bg-[#081C15]/88 px-2.5 py-1 text-[10px] font-medium tracking-[0.2em] uppercase text-[#DFC285]">
            {product.badge}
          </span>
        )}
        {soldOut && (
          <span className="absolute inset-0 flex items-center justify-center bg-[#081C15]/65 text-xs font-medium tracking-[0.24em] uppercase text-[#F4EFE4]">
            Vault Reserved
          </span>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-[10px] font-medium tracking-[0.2em] uppercase text-[#8C6D32]">
          <span>{product.collectionName}</span>
          <span>{product.carat}</span>
        </div>

        <button
          type="button"
          onClick={() => onQuickView(product.slug)}
          className="mt-2 text-left font-serif text-[23px] leading-snug text-[#0D281E] transition-colors hover:text-[#1B4332]"
        >
          {product.name}
        </button>

        <p className="mt-1.5 text-xs text-[#5A655E]">
          {product.metal} / {product.gemstone}
        </p>

        <div className="mt-auto pt-5">
          <div className="mb-4 flex items-baseline justify-between gap-3 border-t border-[#EFE9DC] pt-4">
            <div className="flex items-baseline gap-2.5">
              <span className="font-serif text-2xl font-medium text-[#0D281E]">
                {formatCurrency(product.priceCents)}
              </span>
              {product.comparePriceCents && (
                <span className="text-xs text-[#88918B] line-through">
                  {formatCurrency(product.comparePriceCents)}
                </span>
              )}
            </div>
            <span className="text-[11px] text-[#5A655E]">
              {soldOut ? 'Out of stock' : `${product.stockQty} in vault`}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onQuickView(product.slug)}
              className="border border-[#C9BEA8] px-3 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#0D281E] transition-colors hover:border-[#1B4332] hover:bg-[#F6F2EA]"
            >
              Details
            </button>
            <button
              type="button"
              disabled={soldOut || isAdding}
              onClick={() => onAddToCart(product)}
              className="bg-[#0D281E] px-3 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#F4EFE4] transition-colors hover:bg-[#1B4332] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {soldOut ? 'Reserved' : isAdding ? 'Adding...' : 'Add to Bag'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
