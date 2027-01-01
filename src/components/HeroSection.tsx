import { ArrowRightIcon, ShieldIcon } from '@/components/Icons';

interface HeroSectionProps {
  onExplore: () => void;
  onBookViewing: () => void;
}

export function HeroSection({ onExplore, onBookViewing }: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden bg-[#081C15] text-[#F4EFE4]">
      <div className="absolute inset-0">
        <img
          src="/images/hero-atelier.jpg"
          alt="Veral 18k yellow gold and Colombian emerald high jewellery collar"
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(8,28,21,0.96) 0%, rgba(8,28,21,0.82) 38%, rgba(8,28,21,0.22) 72%, rgba(8,28,21,0.38) 100%)',
          }}
        />
      </div>

      <div className="relative mx-auto flex min-h-[640px] max-w-7xl flex-col justify-between px-6 py-20 lg:min-h-[700px] lg:px-10 lg:py-24">
        <div className="max-w-xl pt-6">
          <div className="mb-6 inline-flex items-center gap-3 border border-[#C6A15B]/40 bg-[#0D281E]/70 px-3.5 py-1.5 text-[11px] tracking-[0.24em] uppercase text-[#DFC285]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#C6A15B]" />
            Muzo Reserve Edition
          </div>

          <h1 className="font-serif text-5xl leading-[1.06] font-normal tracking-[0.01em] text-[#F8F3E8] sm:text-6xl lg:text-7xl">
            Quiet emerald,
            <span className="block italic text-[#DFC285]">forged in gold.</span>
          </h1>

          <p className="mt-6 max-w-md text-sm leading-7 text-[#D4DDCF]/90 sm:text-[15px]">
            Architectural fine jewellery crafted in Geneva from certified Colombian emeralds and recycled 18k yellow gold. Every piece is individually numbered and accompanied by laboratory provenance.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExplore}
              className="inline-flex items-center gap-2.5 bg-[#C6A15B] px-7 py-3.5 text-xs font-semibold tracking-[0.2em] uppercase text-[#081C15] transition-colors hover:bg-[#DFC285]"
            >
              Explore Collection
              <ArrowRightIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onBookViewing}
              className="inline-flex items-center gap-2 border border-[#DFC285]/45 bg-[#081C15]/55 px-7 py-3.5 text-xs font-medium tracking-[0.2em] uppercase text-[#F4EFE4] backdrop-blur-sm transition-colors hover:border-[#DFC285] hover:bg-[#1B4332]"
            >
              Private Consultation
            </button>
          </div>
        </div>

        <div className="mt-16 grid max-w-2xl grid-cols-1 gap-6 border-t border-[#C6A15B]/25 pt-7 sm:grid-cols-3">
          <div>
            <p className="font-serif text-2xl text-[#DFC285]">18k Solid</p>
            <p className="mt-1 text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
              Traceable recycled gold
            </p>
          </div>
          <div>
            <p className="font-serif text-2xl text-[#DFC285]">GIA &amp; SSEF</p>
            <p className="mt-1 text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
              Certified gemstone dossiers
            </p>
          </div>
          <div className="flex items-start gap-2">
            <ShieldIcon className="mt-1 h-4 w-4 shrink-0 text-[#C6A15B]" />
            <div>
              <p className="font-serif text-2xl leading-none text-[#DFC285]">Insured</p>
              <p className="mt-2 text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
                Armored global courier
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
