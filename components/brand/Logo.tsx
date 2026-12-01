type LogoProps = {
  tone?: "brand" | "light";
  className?: string;
};

const tones = {
  brand: {word: "#1F4E79", sun: "#B5552B", wave: "#B5552B", waveSoft: "#E0AE90", kicker: "#5C5850"},
  light: {word: "#FFFFFF", sun: "#E0AE90", wave: "#E0AE90", waveSoft: "#DCE5EE", kicker: "#DCE5EE"},
};

export function Logo({tone = "brand", className = ""}: LogoProps) {
  const colors = tones[tone];

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg width="48" height="40" viewBox="0 0 42 34" fill="none" aria-hidden="true">
        <path d="M6 17a15 15 0 0 1 30 0" stroke={colors.word} strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="21" cy="15.4" r="3.1" fill={colors.sun} />
        <path
          d="M4 24.5c4-2.6 6.7 2.2 10.7 0s6.7 2.2 10.7 0 6.7 2.2 12.6-.4"
          stroke={colors.wave}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M4 30c4-2.6 6.7 2.2 10.7 0s6.7 2.2 10.7 0 6.7 2.2 12.6-.4"
          stroke={colors.waveSoft}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-display text-[2rem]" style={{color: colors.word}}>
          Soléa
        </span>
        <span className="mt-1 text-[0.875rem] font-semibold tracking-[0.2em]" style={{color: colors.kicker}}>
          LONGEVITY
        </span>
      </span>
    </span>
  );
}
