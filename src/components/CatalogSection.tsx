import { ChevronDownIcon, SearchIcon } from '@/components/Icons';
import { ProductCard } from '@/components/ProductCard';
import type { CatalogFilters, Category, Product, ProductFacets } from '@/core/types';

interface CatalogSectionProps {
  categories: Category[];
  products: Product[];
  facets: ProductFacets;
  filters: CatalogFilters;
  loading: boolean;
  error: string | null;
  addingProductId: number | null;
  onChangeFilters: (next: Partial<CatalogFilters>) => void;
  onResetFilters: () => void;
  onQuickView: (slug: string) => void;
  onAddToCart: (product: Product) => void;
}

export function CatalogSection({
  categories,
  products,
  facets,
  filters,
  loading,
  error,
  addingProductId,
  onChangeFilters,
  onResetFilters,
  onQuickView,
  onAddToCart,
}: CatalogSectionProps) {
  const hasActiveFilter =
    filters.category !== 'all' ||
    filters.metal !== 'all' ||
    filters.gemstone !== 'all' ||
    filters.search.trim() !== '' ||
    filters.sort !== 'featured';

  return (
    <section id="collections" className="border-y border-[#DDD3BF] bg-[#EFE9DC]/55 py-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mb-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#8C6D32]">
              Current Vault Release
            </p>
            <h2 className="mt-2 font-serif text-4xl text-[#0D281E]">
              Fine Jewellery Collection
            </h2>
          </div>

          <div className="relative w-full lg:w-80">
            <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B756F]" />
            <input
              type="search"
              value={filters.search}
              onChange={(e) => onChangeFilters({ search: e.target.value })}
              placeholder="Search name, stone, or SKU"
              aria-label="Search jewellery catalog"
              className="w-full border border-[#C9BEA8] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#111915] placeholder:text-[#848D87] focus:border-[#1B4332] focus:outline-none focus:ring-1 focus:ring-[#1B4332]"
            />
          </div>
        </div>

        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#D6CBB6] pb-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeFilters({ category: 'all' })}
              className={`border px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors ${
                filters.category === 'all'
                  ? 'border-[#0D281E] bg-[#0D281E] text-[#DFC285]'
                  : 'border-[#C9BEA8] bg-[#FFFFFF] text-[#324039] hover:border-[#1B4332]'
              }`}
            >
              All Pieces
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChangeFilters({ category: cat.slug })}
                className={`border px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors ${
                  filters.category === cat.slug
                    ? 'border-[#0D281E] bg-[#0D281E] text-[#DFC285]'
                    : 'border-[#C9BEA8] bg-[#FFFFFF] text-[#324039] hover:border-[#1B4332]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <select
                aria-label="Filter by gemstone"
                value={filters.gemstone}
                onChange={(e) => onChangeFilters({ gemstone: e.target.value })}
                className="appearance-none border border-[#C9BEA8] bg-[#FFFFFF] py-2 pl-3.5 pr-10 text-xs font-medium text-[#111915] focus:border-[#1B4332] focus:outline-none focus:ring-1 focus:ring-[#1B4332]"
              >
                <option value="all">All Gemstones</option>
                {facets.gemstones.map((gem) => (
                  <option key={gem} value={gem}>
                    {gem}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C6D32]" />
            </div>

            <div className="relative">
              <select
                aria-label="Sort collection"
                value={filters.sort}
                onChange={(e) =>
                  onChangeFilters({
                    sort: e.target.value as CatalogFilters['sort'],
                  })
                }
                className="appearance-none border border-[#C9BEA8] bg-[#FFFFFF] py-2 pl-3.5 pr-10 text-xs font-medium text-[#111915] focus:border-[#1B4332] focus:outline-none focus:ring-1 focus:ring-[#1B4332]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: New Releases</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C6D32]" />
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="px-2 py-2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#8C6D32] underline underline-offset-4 hover:text-[#0D281E]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-8 border border-[#9E3A33]/35 bg-[#FDF3F2] px-4 py-3 text-sm text-[#7B2721]">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[460px] animate-pulse border border-[#DDD3BF] bg-[#FFFFFF]/70"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-[#DDD3BF] bg-[#FFFFFF] px-6 py-16 text-center">
            <h3 className="font-serif text-3xl text-[#0D281E]">No matching pieces</h3>
            <p className="mt-2 text-sm text-[#5A655E]">
              Try adjusting your gemstone filter or search query to view available creations.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 bg-[#0D281E] px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase text-[#DFC285] hover:bg-[#1B4332]"
            >
              Show Full Collection
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isAdding={addingProductId === product.id}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
