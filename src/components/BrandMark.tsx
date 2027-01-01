interface BrandMarkProps {
  tone?: 'light' | 'dark';
}

export function BrandMark({ tone = 'light' }: BrandMarkProps) {
  const textColor = tone === 'light' ? 'text-[#F4EFE4]' : 'text-[#0D281E]';
  const subColor = tone === 'light' ? 'text-[#DFC285]' : 'text-[#8C6D32]';

  return (
    <span className="inline-flex items-center gap-3 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path
          d="M16 2.5 27.5 11 23 28.5H9L4.5 11 16 2.5Z"
          stroke="#C6A15B"
          strokeWidth="1.4"
        />
        <path
          d="M16 7.5 22.5 13 19.8 24H12.2L9.5 13 16 7.5Z"
          fill="#1B4332"
          stroke="#DFC285"
          strokeWidth="1"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-serif text-[22px] tracking-[0.26em] uppercase font-medium ${textColor}`}>
          Veral
        </span>
        <span className={`text-[9px] tracking-[0.34em] uppercase mt-1 ${subColor}`}>
          Geneva
        </span>
      </span>
    </span>
  );
}
