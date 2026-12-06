/** The SmartHome Residential mark: a small flame that flickers gently. */
export function FlameMark({ className = 'h-6 w-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="shr-a" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#9a3412" />
          <stop offset="0.55" stopColor="#c2410c" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
      </defs>
      <g style={{ transformOrigin: '16px 30px' }} className="animate-flicker">
        <path d="M16 2c1.8 4.6 7.9 8.2 7.9 15.4A7.9 7.9 0 0 1 16 30a7.9 7.9 0 0 1-7.9-7.6c-.1-3.6 1.7-5.9 3.4-7.6.3 2.2 1.3 3.6 2.6 4.2C13.4 13.6 14.2 7 16 2Z" fill="url(#shr-a)" />
      </g>
      <path d="M16.4 15.5c1.3 2.4 3.6 4 3.6 7.3a4 4 0 0 1-8 .2c0-1.5.7-2.7 1.7-3.6.2 1 .7 1.6 1.5 1.9-.3-2 .2-4 1.2-5.8Z" fill="#fde7d4" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <FlameMark />
      <span className={`text-[16px] leading-none tracking-[-0.01em] ${dark ? 'text-white' : 'text-ink'}`}>
        <span className="font-semibold">SmartHome</span>
        <span className={`max-sm:hidden ${dark ? 'text-white/60' : 'text-ink-3'}`}> Residential</span>
      </span>
    </span>
  );
}
