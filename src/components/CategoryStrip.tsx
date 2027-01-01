import type { Category } from '@/core/types';

interface CategoryStripProps {
  categories: Category[];
  activeCategory: string;
  onSelectCategory: (slug: string) => void;
}

export function CategoryStrip({
  categories,
  activeCategory,
  onSelectCategory,
}: CategoryStripProps) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#8C6D32]">
            The Maison Archive
          </p>
          <h2 className="mt-2 font-serif text-3xl text-[#0D281E] sm:text-4xl">
            Curated by silhouette
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-6 text-[#5A655E]">
          Select a discipline below to filter our current vault availability in real time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.slug)}
              className={`luxury-grid-card group overflow-hidden border bg-[#FFFFFF] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6A15B] ${
                isActive ? 'border-[#1B4332] ring-1 ring-[#1B4332]' : 'border-[#DDD3BF]'
              }`}
            >
              <div className="relative aspect-square overflow-hidden bg-[#0D281E]">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute right-3 top-3 border border-[#C6A15B]/50 bg-[#081C15]/85 px-2.5 py-1 text-[10px] tracking-[0.18em] uppercase text-[#DFC285]">
                  {cat.productCount} {cat.productCount === 1 ? 'Piece' : 'Pieces'}
                </span>
              </div>
              <div className="p-5">
                <h3 className="font-serif text-2xl text-[#0D281E]">{cat.name}</h3>
                <p className="mt-1.5 text-xs leading-5 text-[#5A655E]">{cat.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
