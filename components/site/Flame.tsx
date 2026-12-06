/** The SmartHome Residential flame mark: two tongues of fire that flicker out of step. */
export function FlameMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <defs>
        <linearGradient id="hf-a" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e1420f" />
          <stop offset="0.6" stopColor="#f05a1a" />
          <stop offset="1" stopColor="#ffb347" />
        </linearGradient>
        <linearGradient id="hf-b" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ff8a3d" />
          <stop offset="1" stopColor="#ffe3a3" />
        </linearGradient>
      </defs>
      <g style={{ transformOrigin: '16px 30px' }} className="animate-flicker">
        <path d="M16 2c1.8 4.6 7.9 8.2 7.9 15.4A7.9 7.9 0 0 1 16 30a7.9 7.9 0 0 1-7.9-7.6c-.1-3.6 1.7-5.9 3.4-7.6.3 2.2 1.3 3.6 2.6 4.2C13.4 13.6 14.2 7 16 2Z" fill="url(#hf-a)" />
      </g>
      <g style={{ transformOrigin: '16px 30px', animationDelay: '-1.1s', animationDuration: '1.7s' }} className="animate-flicker">
        <path d="M16.4 14.5c1.4 2.6 4 4.4 4 8.1a4.4 4.4 0 0 1-8.8.2c0-1.7.8-3 1.9-4 .2 1.1.8 1.8 1.6 2.1-.3-2.2.2-4.4 1.3-6.4Z" fill="url(#hf-b)" />
      </g>
    </svg>
  );
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <FlameMark />
      <span className={`text-[17px] font-semibold tracking-[-0.02em] ${dark ? 'text-white' : 'text-ink'}`}>
        SmartHome<span className="font-normal text-ink-3"> Residential</span>
      </span>
    </span>
  );
}
