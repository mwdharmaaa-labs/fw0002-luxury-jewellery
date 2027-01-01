import { BrandMark } from '@/components/BrandMark';
import { BagIcon } from '@/components/Icons';

interface HeaderProps {
  bagCount: number;
  onOpenCart: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Header({ bagCount, onOpenCart, onNavigate }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#C6A15B]/25 bg-[#081C15]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('top');
          }}
          className="focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#DFC285]"
        >
          <BrandMark tone="light" />
        </a>

        <nav className="hidden items-center gap-9 text-xs tracking-[0.2em] uppercase text-[#E6DEC8]/90 md:flex">
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="transition-colors hover:text-[#DFC285]"
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => onNavigate('atelier')}
            className="transition-colors hover:text-[#DFC285]"
          >
            Atelier
          </button>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="transition-colors hover:text-[#DFC285]"
          >
            Private Salon
          </button>
        </nav>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className="hidden border border-[#C6A15B]/50 px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#DFC285] transition-colors hover:bg-[#C6A15B] hover:text-[#081C15] sm:inline-flex"
          >
            Book Viewing
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag (${bagCount} items)`}
            className="relative inline-flex items-center gap-2 border border-[#C6A15B]/35 bg-[#102E22] px-3.5 py-2 text-xs tracking-[0.14em] uppercase text-[#F4EFE4] transition-colors hover:border-[#DFC285] hover:bg-[#1B4332]"
          >
            <BagIcon className="h-4 w-4 text-[#DFC285]" />
            <span className="hidden sm:inline">Bag</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C6A15B] px-1.5 text-[10px] font-semibold text-[#081C15]">
              {bagCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
