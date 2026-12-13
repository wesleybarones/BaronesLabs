type Props = { variant?: "ink" | "white"; size?: "sm" | "md" | "lg"; className?: string };

export function SnowHouseMark({ className = "" }: { className?: string }) {
  // Floco de neve sobre o telhado com janela — redesenho vetorial da logo do cliente.
  const arm = (deg: number) => (
    <g transform={`rotate(${deg} 32 22)`} key={deg}>
      <line x1="32" y1="22" x2="32" y2="4" />
      <polyline points="27,8 32,11 37,8" fill="none" />
      <polyline points="28.5,13.5 32,16 35.5,13.5" fill="none" />
    </g>
  );
  return (
    <svg viewBox="0 0 64 60" className={className} aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {[0, 60, 120, 180, 240, 300].map(arm)}
      <path d="M6 58 L32 44 L58 58" strokeWidth="1.8" />
      <g fill="currentColor" stroke="none">
        <rect x="29" y="49" width="2.6" height="2.6" />
        <rect x="32.4" y="49" width="2.6" height="2.6" />
        <rect x="29" y="52.4" width="2.6" height="2.6" />
        <rect x="32.4" y="52.4" width="2.6" height="2.6" />
      </g>
    </svg>
  );
}

const sizes = {
  sm: { mark: "h-8 w-8", small: "text-[0.7rem]", big: "text-lg tracking-[0.28em]" },
  md: { mark: "h-12 w-12", small: "text-sm", big: "text-2xl tracking-[0.3em]" },
  lg: { mark: "h-20 w-20 sm:h-24 sm:w-24", small: "text-xl sm:text-2xl", big: "text-4xl sm:text-6xl tracking-[0.25em]" },
};

export function Logo({ variant = "ink", size = "sm", className = "" }: Props) {
  const s = sizes[size];
  const color = variant === "white" ? "text-white" : "text-ink";
  return (
    <span className={`inline-flex items-center ${size === "lg" ? "flex-col gap-3" : "gap-2"} ${color} ${className}`} role="img" aria-label="Casa do Inverno">
      <SnowHouseMark className={s.mark} />
      <span className="flex flex-col items-center leading-none font-serif" aria-hidden="true">
        <span className={`${s.small} lowercase`}>casa do</span>
        {size === "lg" && <span className="rule-diamond my-1 w-full text-[0.55rem]">◆</span>}
        <span className={`${s.big} uppercase -mr-[0.25em]`}>Inverno</span>
      </span>
    </span>
  );
}
