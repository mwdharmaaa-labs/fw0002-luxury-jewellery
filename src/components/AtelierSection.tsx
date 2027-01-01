export function AtelierSection() {
  return (
    <section id="atelier" className="bg-[#081C15] py-24 text-[#F4EFE4]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-12 lg:px-10">
        <div className="lg:col-span-6">
          <div className="relative overflow-hidden border border-[#C6A15B]/35">
            <img
              src="/images/atelier-craft.jpg"
              alt="Master goldsmith setting a faceted green emerald into an 18k yellow gold mounting"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-6 lg:pl-6">
          <p className="text-[11px] font-medium tracking-[0.26em] uppercase text-[#DFC285]">
            The Geneva Atelier
          </p>
          <h2 className="mt-3 font-serif text-4xl leading-tight text-[#F8F3E8] sm:text-5xl">
            Every stone selected by hand, never by algorithm.
          </h2>
          <p className="mt-6 text-sm leading-7 text-[#C8D4CC]">
            Our gemmologists spend months inspecting individual parcels of Muzo and Chivor emeralds for balanced saturation and luminous internal garden character. Each mounting is hand-forged in recycled 18k yellow gold so weight, drape, and light entry remain effortless for decades.
          </p>

          <div className="mt-10 grid grid-cols-1 gap-6 border-t border-[#C6A15B]/25 pt-8 sm:grid-cols-3">
            <div>
              <p className="font-serif text-3xl text-[#DFC285]">40x</p>
              <p className="mt-1 text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
                Microscope claw finishing
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl text-[#DFC285]">100%</p>
              <p className="mt-1 text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
                Recycled 18k gold alloy
              </p>
            </div>
            <div>
              <p className="font-serif text-3xl text-[#DFC285]">Lifetime</p>
              <p className="mt-1 text-[11px] tracking-[0.16em] uppercase text-[#A8B8AE]">
                Annual salon care &amp; check
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
