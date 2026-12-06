/**
 * The SmartHome Residential mark: a house roofline over a pair of cabinet
 * doors, with two small ember pulls. 
 */
export function Mark({ className = 'h-6 w-6', dark = false }: { className?: string; dark?: boolean }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="9" fill={dark ? '#fff' : '#1c1917'} />
      <g fill="none" stroke={dark ? '#1c1917' : '#fff'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8.5 15 16 8.5l7.5 6.5" />
        <path d="M11 13.5V23.5h10V13.5" />
        <path d="M16 16.5v7" />
      </g>
      <circle cx="14.3" cy="20" r="1.1" fill="#ea580c" />
      <circle cx="17.7" cy="20" r="1.1" fill="#ea580c" />
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <Mark className="h-7 w-7" dark={dark} />
      <span className={`text-[16px] leading-none tracking-[-0.01em] ${dark ? 'text-white' : 'text-ink'}`}>
        <span className="font-semibold">SmartHome</span>
        <span className={`max-sm:hidden ${dark ? 'text-white/60' : 'text-ink-3'}`}> Residential</span>
      </span>
    </span>
  );
}
