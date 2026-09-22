type LogoProps = {
  tone?: "cream" | "sage";
  className?: string;
};

export function Logo({tone = "cream", className = ""}: LogoProps) {
  const word = tone === "sage" ? "#FDFAF3" : "#2166A5";
  const mark = tone === "sage" ? "#FDFAF3" : "#2166A5";
  const wave = tone === "sage" ? "#E0AE90" : "#C96736";
  const waveSoft = tone === "sage" ? "#7EB6DE" : "#E0AE90";
  const kicker = tone === "sage" ? "#E7EFE3" : "#B0552B";

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <svg width="48" height="40" viewBox="0 0 42 34" fill="none" aria-hidden="true">
        <path
          d="M6 17a15 15 0 0 1 30 0"
          stroke={mark}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <circle cx="21" cy="15.4" r="3.1" fill="#C96736" />
        <path
          d="M4 24.5c4-2.6 6.7 2.2 10.7 0s6.7 2.2 10.7 0 6.7 2.2 12.6-.4"
          stroke={wave}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M4 30c4-2.6 6.7 2.2 10.7 0s6.7 2.2 10.7 0 6.7 2.2 12.6-.4"
          stroke={waveSoft}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className="font-display text-[1.85rem] font-semibold tracking-[-0.02em]"
          style={{color: word}}
        >
          Soléa
        </span>
        <span
          className="mt-1.5 font-label text-[0.62rem] font-semibold tracking-[0.34em]"
          style={{color: kicker}}
        >
          LONGEVITY
        </span>
      </span>
    </span>
  );
}
