'use client';

import { motion, useReducedMotion } from 'framer-motion';

/**
 * The hero's picture: a kitchen elevation that draws itself, with a laser
 * level line sweeping across, like a layout on install day.
 */
export default function Elevation() {
  const reduce = useReducedMotion();
  const draw = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: 1.4, delay, ease: [0.4, 0, 0.2, 1] as const },
        };

  const stroke = { stroke: '#2a241e', strokeWidth: 1.4, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const thin = { stroke: '#b9aea2', strokeWidth: 1, fill: 'none' };

  // Uppers on the left, a hood over the range, floating shelves on the right.
  const uppers = [40, 130];
  const bases = [40, 130, 220, 340, 430];

  return (
    <div className="relative aspect-[5/4] w-full">
      <svg viewBox="0 0 520 416" className="absolute inset-0 h-full w-full">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M20 0H0V20" fill="none" stroke="#efe9e0" strokeWidth="1" />
          </pattern>
          <linearGradient id="laser" x1="0" x2="1">
            <stop offset="0" stopColor="#f05a1a" stopOpacity="0" />
            <stop offset="0.5" stopColor="#f05a1a" />
            <stop offset="1" stopColor="#ff8a3d" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#d9b48a" />
            <stop offset="1" stopColor="#b98a5c" />
          </linearGradient>
        </defs>
        <rect width="520" height="416" fill="url(#grid)" />

        {/* Uppers */}
        {uppers.map((x, i) => (
          <motion.rect key={`u${i}`} x={x} y={56} width={80} height={118} rx={3} {...stroke} {...draw(0.1 + i * 0.08)} />
        ))}
        {/* Hood / gap over range */}
        <motion.path d="M240 56 L320 56 L330 120 L230 120 Z" {...stroke} {...draw(0.5)} />
        {/* Floating shelf */}
        {[78, 138].map((y, i) => (
          <motion.rect key={y} x={350} y={y} width={160} height={9} rx={2} fill="url(#wood)" stroke="none"
            initial={reduce ? false : { scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }} style={{ transformOrigin: `350px ${y + 4}px` }}
            transition={{ duration: 0.8, delay: 1.4 + i * 0.2 }} />
        ))}
        {/* Decor on the shelves */}
        <motion.g {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 2 } })} stroke="#2a241e" strokeWidth={1.2} fill="none">
          <path d="M372 78 V60 H384 V78 M392 78 V66 H402 V78" />
          <circle cx={470} cy={68} r={9} />
          <path d="M420 138 V116 H428 V138 M432 138 V120 H438 V138 M442 138 V112 H450 V138" />
          <path d="M378 138 c0-10 14-10 14 0" />
        </motion.g>

        {/* Countertop */}
        <motion.path d="M30 248 H500" stroke="#2a241e" strokeWidth={5} strokeLinecap="round" {...draw(0.7)} />
        {/* Bases */}
        {bases.map((x, i) => (
          <motion.rect key={`b${i}`} x={x} y={254} width={i === 2 ? 110 : 80} height={118} rx={3} {...stroke} {...draw(0.8 + i * 0.08)} />
        ))}
        {/* Drawer lines and pulls */}
        {[40, 130, 340, 430].map((x, i) => (
          <motion.g key={`d${i}`} {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 1.4 + i * 0.06 } })}>
            <path d={`M${x} 290 H${x + 80} M${x} 330 H${x + 80}`} {...thin} />
            <path d={`M${x + 30} 272 H${x + 50} M${x + 30} 310 H${x + 50} M${x + 30} 350 H${x + 50}`} stroke="#2a241e" strokeWidth={2} strokeLinecap="round" />
          </motion.g>
        ))}
        {/* Range */}
        <motion.g {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 1.5 } })}>
          <rect x={234} y={268} width={82} height={58} rx={4} fill="#f6f1ea" stroke="#2a241e" strokeWidth={1.2} />
          {[252, 272, 292].map((cx) => <circle key={cx} cx={cx} cy={262} r={3} fill="#2a241e" />)}
        </motion.g>
        {/* Toe kick + floor */}
        <path d="M20 386 H510" stroke="#cfc5b8" strokeWidth={1.2} />

        {/* Dimension: overall width */}
        <motion.g {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 1.9 } })}>
          <path d="M40 30 H510 M40 24 V36 M510 24 V36" stroke="#8a8178" strokeWidth={1} />
          <rect x={240} y={20} width={56} height={20} rx={10} fill="#faf8f5" />
          <text x={268} y={34} textAnchor="middle" fontSize={11} fill="#4a423a" fontFamily="var(--font-geist-mono)">156¼″</text>
          <path d="M20 254 V372 M14 254 H26 M14 372 H26" stroke="#8a8178" strokeWidth={1} />
          <text x={12} y={318} fontSize={11} fill="#4a423a" fontFamily="var(--font-geist-mono)" transform="rotate(-90 12 318)" textAnchor="middle">34½″</text>
        </motion.g>

        {/* Laser level line sweeping across */}
        <motion.g
          {...(reduce
            ? {}
            : { initial: { opacity: 0 }, animate: { opacity: [0, 1, 1, 0.85] }, transition: { delay: 2.1, duration: 1.2 } })}
        >
          <rect x={20} y={213} width={490} height={2} fill="url(#laser)">
            {!reduce && <animate attributeName="x" values="-300;260;-300" dur="5s" repeatCount="indefinite" />}
          </rect>
          <path d="M20 214 H510" stroke="#f05a1a" strokeWidth={0.8} strokeDasharray="2 5" opacity={0.6} />
        </motion.g>
      </svg>

      {/* Floating chips */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.3, duration: 0.6 }}
        className="absolute left-[4%] top-[44%] rounded-full border border-line bg-white/90 px-3 py-1.5 font-mono text-[11.5px] text-ink-2 shadow-sm backdrop-blur"
      >
        <span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-ember align-middle" /> level ±1/32″
      </motion.div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2.6, duration: 0.6 }}
        className="absolute right-[3%] top-[40%] rounded-full border border-line bg-white/90 px-3 py-1.5 font-mono text-[11.5px] text-ink-2 shadow-sm backdrop-blur"
      >
        floating shelf · 2 studs + blocking
      </motion.div>
    </div>
  );
}
