'use client';

import { createContext, useContext, useId, type ReactNode } from 'react';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { PALETTES, SIGNATURE, shade, type Palette, type PaletteKey } from './palettes';

/**
 * Original, hand-built illustrations of each service: flat front elevations in
 * the site's palette. Everything assembles itself when it scrolls into view,
 * and any scene can be re-coloured with a palette (the style explorer uses this).
 */

interface Fills { front: string; wood: string; counter: string; drop: string; dropSoft: string; soft: string; grain: string; metal: string; blur1: string; marble: string }
interface Ctx { p: Palette; id: (name: string) => string; f: Fills }
const ArtCtx = createContext<Ctx>({ p: PALETTES.oak, id: (n) => n, f: { front: '', wood: '', counter: '', drop: '', dropSoft: '', soft: '', grain: '', metal: '', blur1: '', marble: '' } });
const useArt = () => useContext(ArtCtx);

const ease = [0.2, 0.7, 0.2, 1] as const;
const at = (i: number) => ({ delay: 0.08 + i * 0.09, duration: 0.7, ease });

const V: Record<'rise' | 'drop' | 'fade' | 'growX' | 'growY' | 'pop' | 'slide', Variants> = {
  rise: { hidden: { opacity: 0, y: 16 }, show: (i = 0) => ({ opacity: 1, y: 0, transition: at(i) }) },
  drop: { hidden: { opacity: 0, y: -16 }, show: (i = 0) => ({ opacity: 1, y: 0, transition: at(i) }) },
  fade: { hidden: { opacity: 0 }, show: (i = 0) => ({ opacity: 1, transition: at(i) }) },
  growX: { hidden: { opacity: 0, scaleX: 0 }, show: (i = 0) => ({ opacity: 1, scaleX: 1, transition: at(i) }) },
  growY: { hidden: { opacity: 0, scaleY: 0 }, show: (i = 0) => ({ opacity: 1, scaleY: 1, transition: at(i) }) },
  pop: { hidden: { opacity: 0, scale: 0.85 }, show: (i = 0) => ({ opacity: 1, scale: 1, transition: at(i) }) },
  slide: { hidden: { opacity: 0, x: -18 }, show: (i = 0) => ({ opacity: 1, x: 0, transition: at(i) }) },
};

const ORIGIN: Partial<Record<keyof typeof V, string>> = { growX: 'left center', growY: 'center bottom', pop: 'center' };

function G({ i = 0, v = 'rise', shadow, children }: { i?: number; v?: keyof typeof V; shadow?: 'drop' | 'soft'; children: ReactNode }) {
  const { f } = useArt();
  return (
    <motion.g variants={V[v]} custom={i} style={ORIGIN[v] ? { transformBox: 'fill-box', transformOrigin: ORIGIN[v] } : undefined}>
      {shadow ? <g filter={shadow === 'drop' ? f.drop : f.dropSoft}>{children}</g> : children}
    </motion.g>
  );
}



/** Four panes of light, sheared as if the sun comes in high from the left. */
const WINDOW = (() => {
  const o = [26, 38], a = [118, 0], b = [70, 210];
  const pt = (u: number, v: number) => `${(o[0] + a[0] * u + b[0] * v).toFixed(1)} ${(o[1] + a[1] * u + b[1] * v).toFixed(1)}`;
  const panes: [number, number, number, number][] = [[0, 0.47, 0, 0.48], [0.53, 1, 0, 0.48], [0, 0.47, 0.52, 1], [0.53, 1, 0.52, 1]];
  return panes.map(([u0, u1, v0, v1]) => `M${pt(u0, v0)} L${pt(u1, v0)} L${pt(u1, v1)} L${pt(u0, v1)} Z`);
})();

/** Floor boards in one-point perspective: they run away from the viewer toward a vanishing point at eye level. */
const FLOOR = (() => {
  const vx = 240, vy = 150, top = 304, bot = 360;
  const X = (xt: number, y: number) => vx + (xt - vx) * ((y - vy) / (top - vy));
  const out: { d: string; seam: string; t: number }[] = [];
  for (let i = 0, xt = -180; xt < 660; xt += 34, i++) {
    const x2 = xt + 34;
    const d = `M${xt} ${top} L${x2} ${top} L${X(x2, bot).toFixed(1)} ${bot} L${X(xt, bot).toFixed(1)} ${bot} Z`;
    // one end joint per board, staggered
    const jy = top + 8 + ((i * 23) % 44);
    const seam = `M${X(xt, bot).toFixed(1)} ${bot} L${xt} ${top} M${X(xt, jy).toFixed(1)} ${jy} L${X(x2, jy).toFixed(1)} ${jy}`;
    out.push({ d, seam, t: ((i * 5) % 5) - 2 + (i % 2 ? 0.5 : 0) });
  }
  return out;
})();

/** The canvas every scene draws on: wall, floor, shared gradients. */
function Frame({ label, palette, className, children, loop }: { label: string; palette: Palette; className?: string; children: ReactNode; loop?: boolean }) {
  const reduce = useReducedMotion();
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `${n}-${raw}`;
  const p = palette;
  const u = (n: string) => `url(#${id(n)})`;
  const f: Fills = { front: u('front'), wood: u('woodg'), counter: u('counterg'), drop: u('drop'), dropSoft: u('dropsoft'), soft: u('soft'), grain: u('grain'), metal: u('metal'), blur1: u('blur1'), marble: u('marble') };
  return (
    <ArtCtx.Provider value={{ p, id, f }}>
      <motion.svg
        viewBox="0 0 480 360"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={label}
        className={`art block h-full w-full ${className ?? ''}`}
        initial={reduce ? false : 'hidden'}
        whileInView="show"
        animate={reduce ? 'show' : undefined}
        viewport={{ once: true, amount: 0.35 }}
        data-loop={loop ? '' : undefined}
      >
        <defs>
          <linearGradient id={id('front')} x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor={shade(p.body, 0.1)} />
            <stop offset="0.55" stopColor={p.body} />
            <stop offset="1" stopColor={shade(p.body, -0.09)} />
          </linearGradient>
          <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={shade(p.hardware, 0.35)} />
            <stop offset="0.45" stopColor={p.hardware} />
            <stop offset="1" stopColor={shade(p.hardware, -0.35)} />
          </linearGradient>
          <filter id={id('blur1')} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <pattern id={id('marble')} width="160" height="12" patternUnits="userSpaceOnUse">
            <path d="M0 7 C30 3 50 10 80 5 S130 2 160 7" fill="none" stroke="#8a8378" strokeOpacity="0.16" strokeWidth="0.6" />
            <path d="M20 12 C40 8 70 11 95 9" fill="none" stroke="#8a8378" strokeOpacity="0.1" strokeWidth="0.5" />
          </pattern>
          <linearGradient id={id('key')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff4e2" stopOpacity="0.16" />
            <stop offset="0.5" stopColor="#fff4e2" stopOpacity="0" />
            <stop offset="1" stopColor="#140c06" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={id('spill')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffd59e" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffd59e" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id('woodg')} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={shade(p.wood, -0.04)} />
            <stop offset="0.5" stopColor={shade(p.wood, 0.06)} />
            <stop offset="1" stopColor={shade(p.wood, -0.06)} />
          </linearGradient>
          <linearGradient id={id('counterg')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.counter, 0.12)} />
            <stop offset="1" stopColor={shade(p.counter, -0.04)} />
          </linearGradient>
          <linearGradient id={id('floorg')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={shade(p.floor, 0.04)} />
            <stop offset="1" stopColor={shade(p.floor, -0.07)} />
          </linearGradient>
          <linearGradient id={id('sun')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={id('vig')} cx="0.5" cy="0.45" r="0.75">
            <stop offset="0.6" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#3a2a1a" stopOpacity="0.12" />
          </radialGradient>
          <pattern id={id('grain')} width="120" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 2.5 Q30 1.6 60 2.5 T120 2.5" fill="none" stroke="#000" strokeOpacity="0.035" strokeWidth="0.7" />
          </pattern>
          <filter id={id('drop')} x="-25%" y="-25%" width="150%" height="170%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b1" />
            <feOffset in="b1" dy="12" result="o1" />
            <feFlood floodColor="#24160c" floodOpacity="0.2" />
            <feComposite in2="o1" operator="in" result="s1" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.6" result="b2" />
            <feOffset in="b2" dy="2" result="o2" />
            <feFlood floodColor="#24160c" floodOpacity="0.28" />
            <feComposite in2="o2" operator="in" result="s2" />
            <feMerge><feMergeNode in="s1" /><feMergeNode in="s2" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id={id('dropsoft')} x="-25%" y="-25%" width="150%" height="170%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="5" result="b1" />
            <feOffset in="b1" dy="6" result="o1" />
            <feFlood floodColor="#24160c" floodOpacity="0.18" />
            <feComposite in2="o1" operator="in" result="s1" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="b2" />
            <feOffset in="b2" dy="1.2" result="o2" />
            <feFlood floodColor="#24160c" floodOpacity="0.22" />
            <feComposite in2="o2" operator="in" result="s2" />
            <feMerge><feMergeNode in="s1" /><feMergeNode in="s2" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id={id('pane')} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
          <pattern id={id('noise')} width="200" height="200" patternUnits="userSpaceOnUse">
            <image href="/img/noise.png" width="200" height="200" />
          </pattern>
          <linearGradient id={id('ceil')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1d140c" stopOpacity={p.dim ? 0.28 : 0.13} />
            <stop offset="1" stopColor="#1d140c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={id('sheen')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <filter id={id('soft')} x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="4" />
          </filter>
          <linearGradient id={id('wall')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.wall} />
            <stop offset="1" stopColor={p.wallLow} />
          </linearGradient>
          <linearGradient id={id('warm')} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffc98a" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffc98a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={id('halo')}>
            <stop offset="0" stopColor="#ffb470" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffb470" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={id('mirror')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#eef1f2" />
            <stop offset="0.55" stopColor="#d5dbde" />
            <stop offset="1" stopColor="#c4cbcf" />
          </linearGradient>
          <linearGradient id={id('screen')} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2a2928" />
            <stop offset="1" stopColor="#121110" />
          </linearGradient>
        </defs>
        <rect width="480" height="360" fill={`url(#${id('wall')})`} />
        <rect width="480" height="360" fill={u('noise')} opacity={p.dim ? 0.26 : 0.16} />
        {/* soft shade near the ceiling */}
        <rect width="480" height="120" fill={u('ceil')} />
        {/* daylight through a four-pane window off to the left, cast on the wall */}
        <g filter={u('pane')} opacity={p.dim ? 0.2 : 0.42}>
          {WINDOW.map((d) => <path key={d} d={d} fill={p.dim ? '#ffe7c4' : '#fffaf0'} />)}
        </g>
        {/* floor: boards with a little tone variation, a sheen, then contact shade */}
        <rect y="304" width="480" height="56" fill={u('floorg')} />
        {FLOOR.map((b, k) => (
          <path key={k} d={b.d} fill={shade(p.floor, b.t * 0.03)} />
        ))}
        {FLOOR.map((b, k) => (
          <path key={`s${k}`} d={b.seam} stroke="#000" strokeOpacity="0.09" strokeWidth="0.8" fill="none" />
        ))}
        <rect y="304" width="480" height="56" fill={u('noise')} opacity="0.28" />
        <path d="M60 360 L150 304 H330 L420 360 Z" fill={u('sheen')} opacity="0.35" />
        {/* skirting board */}
        <rect y="297" width="480" height="7" fill={shade(p.wall, p.dim ? -0.08 : 0.35)} />
        <rect y="297" width="480" height="1" fill="#fff" opacity="0.4" />
        <rect y="300" width="480" height="12" fill="#000" opacity="0.09" filter={u('soft')} />
        <rect y="304" width="480" height="1.2" fill={shade(p.floor, -0.2)} opacity="0.6" />
        {children}
        <g filter={u('pane')} opacity={p.dim ? 0.35 : 0.5} style={{ mixBlendMode: 'soft-light' }} pointerEvents="none">
          {WINDOW.map((d) => <path key={d} d={d} fill="#fff" />)}
        </g>
        <rect width="480" height="360" fill={u('key')} pointerEvents="none" />
        <rect width="480" height="360" fill={u('noise')} opacity="0.14" pointerEvents="none" />
        <rect width="480" height="360" fill={u('vig')} pointerEvents="none" />
      </motion.svg>
    </ArtCtx.Provider>
  );
}

// ── Building blocks ────────────────────────────────────────────────────────

function Door({ x, y, w, h, handle = 'v', side = 'r' }: { x: number; y: number; w: number; h: number; handle?: 'v' | 'h' | 'none'; side?: 'l' | 'r' | 'c' }) {
  const { p, f } = useArt();
  const hx = side === 'r' ? x + w - 9 : side === 'l' ? x + 6 : x + w / 2 - 1.5;
  return (
    <g>
      <rect x={x + 0.75} y={y + 0.75} width={w - 1.5} height={h - 1.5} rx="1.5" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
      {p.grain && <rect x={x + 1.5} y={y + 1.5} width={w - 3} height={h - 3} fill={f.grain} />}
      {/* bevelled edges: lit top and left, shaded right and bottom */}
      <rect x={x + 1.5} y={y + 1.5} width={w - 3} height="1" fill="#fff" opacity="0.4" />
      <rect x={x + 1.5} y={y + 1.5} width="1" height={h - 3} fill="#fff" opacity="0.22" />
      <rect x={x + w - 2.5} y={y + 1.5} width="1" height={h - 3} fill="#000" opacity="0.14" />
      <rect x={x + 1.5} y={y + h - 2.5} width={w - 3} height="1" fill="#000" opacity="0.16" />
      {p.shaker && (
        <>
          <rect x={x + 7} y={y + 7} width={w - 14} height={h - 14} rx="1" fill="none" stroke={p.bodyShade} strokeWidth="1.5" />
          <rect x={x + 7.5} y={y + 7.5} width={w - 15} height="1.4" fill="#000" opacity="0.12" />
          <rect x={x + 7.5} y={y + h - 8.6} width={w - 15} height="1" fill="#fff" opacity="0.3" />
        </>
      )}
      {handle === 'v' && (() => {
        const hy = y + h / 2 - (side === 'c' ? 9 : h > 80 ? 16 : 10);
        const hh = h > 80 ? 32 : 20;
        return (
          <g>
            <rect x={hx + 1.5} y={hy + 2} width="3" height={hh} rx="1.5" fill="#000" opacity="0.18" filter={f.blur1} />
            <rect x={hx} y={hy} width="3" height={hh} rx="1.5" fill={f.metal} />
            <rect x={hx + 0.6} y={hy + 1.5} width="0.9" height={hh - 3} rx="0.45" fill="#fff" opacity="0.55" />
          </g>
        );
      })()}
      {handle === 'h' && (() => {
        const hy = y + Math.min(10, h / 2 - 1.5);
        return (
          <g>
            <rect x={x + w / 2 - 13} y={hy + 2} width="28" height="3" rx="1.5" fill="#000" opacity="0.18" filter={f.blur1} />
            <rect x={x + w / 2 - 14} y={hy} width="28" height="3" rx="1.5" fill={f.metal} />
            <rect x={x + w / 2 - 12.5} y={hy + 0.6} width="25" height="0.9" rx="0.45" fill="#fff" opacity="0.55" />
          </g>
        );
      })()}
    </g>
  );
}

/** Counter top detail: a lit top face seen slightly from above, a stone vein and a crisp front edge. */
function Top({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const { p, f } = useArt();
  const t = Math.min(4, h * 0.45);
  return (
    <g>
      <path d={`M${x + 2} ${y} H${x + w - 2} L${x + w} ${y + t} H${x} Z`} fill={shade(p.counter, 0.25)} />
      <rect x={x} y={y + t} width={w} height="0.8" fill="#fff" opacity="0.7" />
      <rect x={x} y={y + t + 0.8} width={w} height={h - t - 0.8} fill={f.marble} />
      <rect x={x} y={y + h - 1} width={w} height="1" fill="#000" opacity="0.12" />
    </g>
  );
}

function Shadow({ x, y, w, o = 0.08 }: { x: number; y: number; w: number; o?: number }) {
  const { f } = useArt();
  return <rect x={x} y={y} width={w} height="8" rx="4" fill="#2a1d12" opacity={o * 2.2} filter={f.soft} />;
}

function Plant({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const { p, f } = useArt();
  const dark = shade(p.leaf, -0.22);
  const leaves: [number, number, number, number][] = [
    [0, -36, 15, 0], [-8, -30, 13, -24], [8, -31, 13, 22], [-14, -21, 9, -52], [14, -22, 9, 50], [-4, -24, 10, -8], [5, -25, 10, 10],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="0.5" rx="11" ry="2" fill="#000" opacity="0.12" />
      {leaves.map(([cx, cy, ry, rot], k) => (
        <g key={k} transform={`rotate(${rot} ${cx} ${cy + ry})`}>
          <ellipse cx={cx} cy={cy} rx={ry * 0.33} ry={ry} fill={k % 2 ? dark : p.leaf} />
          <path d={`M${cx} ${cy - ry * 0.8} V${cy + ry * 0.9}`} stroke="#fff" strokeOpacity="0.25" strokeWidth="0.6" />
        </g>
      ))}
      <path d="M-9.5 -15 H9.5 L7.5 0 H-7.5 Z" fill={p.pot} />
      <rect x="-10" y="-17" width="20" height="3.5" rx="1.2" fill={shade(p.pot, 0.1)} />
      <path d="M-6 -12 L-5 -2" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

function Glow({ x, y, w, h, i = 8 }: { x: number; y: number; w: number; h: number; i?: number }) {
  const { id } = useArt();
  return (
    <G v="fade" i={i}>
      <rect x={x} y={y} width={w} height="2" fill="#ffe2b8" />
      <rect x={x + 4} y={y - 1} width={w - 8} height="4" fill="#ffd59e" opacity="0.6" filter={`url(#${id('blur1')})`} />
      <rect x={x} y={y + 2} width={w} height={h} fill={`url(#${id('warm')})`} />
      <ellipse cx={x + w / 2} cy={y + h + 26} rx={w * 0.45} ry="7" fill={`url(#${id('spill')})`} opacity="0.7" />
    </G>
  );
}

function Pulse({ cx, cy, rx, ry, i = 9 }: { cx: number; cy: number; rx: number; ry: number; i?: number }) {
  const { id } = useArt();
  return (
    <G v="fade" i={i}>
      <motion.ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${id('halo')})`} animate={{ opacity: [0.55, 0.95, 0.55] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }} />
    </G>
  );
}

// ── Scenes ─────────────────────────────────────────────────────────────────

function Kitchen() {
  const { p, f } = useArt();
  return (
    <>
      {/* base run */}
      <G i={0} shadow="drop">
        <Shadow x={60} y={300} w={360} o={0.06} />
        <rect x="64" y="296" width="352" height="8" fill={p.toe} />
        <Door x={60} y={222} w={120} h={20} handle="h" />
        <Door x={60} y={242} w={120} h={24} handle="h" />
        <Door x={60} y={266} w={120} h={30} handle="h" />
        <Door x={300} y={222} w={60} h={74} side="r" />
        <Door x={360} y={222} w={60} h={74} side="l" />
      </G>
      <G i={1}>
        <rect x="180" y="222" width="120" height="74" fill={p.bodyShade} />
        <rect x="186" y="224" width="108" height="10" rx="1.5" fill={p.appliance} />
        {[204, 222, 240, 258, 276].map((cx) => <circle key={cx} cx={cx} cy="229" r="2.6" fill={p.metal} />)}
        <rect x="186" y="237" width="108" height="56" rx="3" fill={p.dark} />
        <rect x="198" y="252" width="84" height="32" rx="2" fill="#3a3734" />
        <path d="M206 284 L226 252 H236 L216 284 Z" fill="#fff" opacity="0.07" />
        <rect x="200" y="242" width="80" height="3" rx="1.5" fill={p.metal} />
      </G>
      <G v="growX" i={2}>
        <rect x="52" y="212" width="376" height="10" rx="1" fill={f.counter} />
        <Top x={52} y={212} w={376} h={10} />
        <rect x="52" y="212" width="376" height="1.2" fill="#fff" opacity="0.6" />
        <rect x="52" y="221" width="376" height="1.5" fill={p.counterEdge} />
        <rect x="60" y="222" width="360" height="5" fill="#2a1d12" opacity="0.12" filter={f.soft} />
        <rect x="190" y="209" width="100" height="3" rx="1" fill={p.dark} />
      </G>
      {/* backsplash */}
      <G v="fade" i={3}>
        <rect x="60" y="150" width="360" height="62" fill={p.splash} />
        {[165, 180, 195].map((y) => <rect key={y} x="60" y={y} width="360" height="0.8" fill={p.line} opacity="0.6" />)}
      </G>
      {/* uppers + hood */}
      <G v="drop" i={4} shadow="drop">
        <rect x="58" y="48" width="140" height="7" rx="1" fill={f.front} stroke={p.bodyShade} strokeWidth="1" />
        <Door x={60} y={54} w={68} h={96} side="r" />
        <Door x={128} y={54} w={68} h={96} side="l" />
      </G>
      <G v="drop" i={5} shadow="drop">
        <rect x="282" y="48" width="140" height="7" rx="1" fill={f.front} stroke={p.bodyShade} strokeWidth="1" />
        <Door x={284} y={54} w={68} h={96} side="r" />
        <Door x={352} y={54} w={68} h={96} side="l" />
      </G>
      <G v="drop" i={6} shadow="soft">
        <path d="M226 40 H254 V96 L276 122 H204 L226 96 Z" fill={p.hood} />
        <rect x="204" y="122" width="72" height="7" rx="1" fill={p.hoodShade} />
      </G>
      <Glow x={60} y={150} w={136} h={34} i={8} />
      <Glow x={284} y={150} w={136} h={34} i={8} />
      {/* styling */}
      <G v="pop" i={9}>
        <path d="M370 212 V188 Q370 180 362 180 Q354 180 354 188 V192" fill="none" stroke={p.hardware} strokeWidth="3" strokeLinecap="round" />
        <rect x="128" y="168" width="22" height="44" rx="5" fill={f.wood} />
        <circle cx="139" cy="176" r="2" fill={p.splash} />
        <Plant x={100} y={212} s={0.8} />
      </G>
    </>
  );
}

function Shelves() {
  const { p, f } = useArt();
  const shelf = (y: number) => (
    <>
      <rect x="120" y={y + 14} width="240" height="6" rx="3" fill="#000" opacity="0.06" />
      <rect x="120" y={y} width="240" height="10" rx="1.5" fill={f.wood} />
      <rect x="120" y={y} width="240" height="10" rx="1.5" fill={f.grain} />
      <rect x="120" y={y} width="240" height="1" fill="#fff" opacity="0.35" />
      <rect x="120" y={y + 8} width="240" height="2" fill={p.woodShade} />
    </>
  );
  const books = ['#7f8f86', '#c9a27c', '#3f4448', '#d7cdbf', '#a5776a'];
  return (
    <>
      <G v="growX" i={0} shadow="soft">{shelf(110)}</G>
      <G v="growX" i={1} shadow="soft">{shelf(180)}</G>
      <G v="growX" i={2} shadow="soft">{shelf(250)}</G>
      {/* top shelf: plates, jar, plant */}
      <G v="rise" i={3}>
        <circle cx="160" cy="91" r="19" fill="#fbfaf7" stroke={p.line} strokeWidth="1.5" />
        <circle cx="160" cy="91" r="12" fill="none" stroke={p.line} strokeWidth="1" />
        <circle cx="190" cy="95" r="15" fill="#f3efe8" stroke={p.line} strokeWidth="1.5" />
        <rect x="222" y="84" width="22" height="26" rx="4" fill="#e9eef0" stroke="#cfd8dc" strokeWidth="1.2" />
        <rect x="224" y="80" width="18" height="5" rx="1.5" fill={f.wood} />
        <rect x="225" y="94" width="16" height="15" rx="2" fill="#d9b98c" opacity="0.7" />
        <Plant x={318} y={110} s={0.75} />
      </G>
      {/* middle: books, bowl, print */}
      <G v="rise" i={4}>
        {books.map((c, k) => (
          <rect key={c} x={136 + k * 10} y={180 - (34 + ((k * 7) % 10))} width="8.5" height={34 + ((k * 7) % 10)} rx="1" fill={c} />
        ))}
        <rect x="190" y="150" width="9" height="32" rx="1" fill="#e4d6c2" transform="rotate(14 190 180)" />
        <path d="M238 166 Q258 186 278 166 Z" fill={p.ceramic} />
        <rect x="236" y="164" width="44" height="3" rx="1.5" fill={p.ceramic} />
        <g transform="rotate(-4 320 162)">
          <rect x="298" y="138" width="44" height="42" rx="1" fill={f.wood} />
          <rect x="303" y="143" width="34" height="32" fill="#f7f3ec" />
          <circle cx="320" cy="159" r="8" fill={p.accentSoft} />
        </g>
      </G>
      {/* bottom: vases and cups */}
      <G v="rise" i={5}>
        <path d="M150 250 V222 Q150 214 155 210 V200 H161 V210 Q166 214 166 222 V250 Z" fill={p.ceramic} />
        <circle cx="198" cy="235" r="15" fill="#c9b49b" />
        <rect x="193" y="216" width="10" height="6" rx="2" fill="#c9b49b" />
        {[0, 1, 2].map((k) => <rect key={k} x={250 + k * 16} y={234} width="13" height="16" rx="3" fill={k === 1 ? p.accentSoft : '#f4f1ec'} stroke={p.line} strokeWidth="1" />)}
        <rect x="314" y="226" width="14" height="24" rx="2" fill="#f7f4ef" stroke={p.line} strokeWidth="1" />
        <path d="M321 226 Q318 219 321 214 Q324 219 321 226" fill="#ffb15e" />
      </G>
      <Glow x={120} y={120} w={240} h={28} i={7} />
      <Glow x={120} y={190} w={240} h={28} i={7} />
      <Glow x={120} y={260} w={240} h={28} i={7} />
      <G v="pop" i={8}><Plant x={412} y={304} s={1.5} /></G>
    </>
  );
}

function Laundry() {
  const { p, f } = useArt();
  const Machine = ({ x }: { x: number }) => (
    <g>
      <rect x={x} y="210" width="86" height="86" rx="4" fill="#f6f4f0" stroke={p.line} strokeWidth="1.5" />
      <rect x={x} y="210" width="86" height="12" rx="3" fill="#ebe7e1" />
      <circle cx={x + 70} cy="216" r="3" fill={p.metal} />
      <circle cx={x + 43} cy="262" r="27" fill="#dfe3e5" stroke={p.metal} strokeWidth="5" />
      <circle cx={x + 43} cy="262" r="17" fill="#cdd4d8" />
      <path d={`M${x + 32} ${256} q11 -8 22 0`} stroke="#fff" strokeWidth="2" fill="none" opacity="0.7" />
    </g>
  );
  const Shirt = ({ x, c }: { x: number; c: string }) => (
    <g>
      <path d={`M${x} 160 l-11 6 h22 Z`} fill="none" stroke={p.metal} strokeWidth="1.5" />
      <path d={`M${x - 14} 168 l-8 10 l7 5 v26 h30 v-26 l7 -5 l-8 -10 l-8 -3 q-6 6 -12 0 Z`} fill={c} />
    </g>
  );
  return (
    <>
      <G i={0} shadow="drop">
        <Shadow x={56} y={300} w={76} o={0.06} />
        <Door x={56} y={54} w={74} h={122} side="r" />
        <Door x={56} y={176} w={74} h={120} side="r" />
      </G>
      <G i={1} shadow="soft">
        <Machine x={146} />
        <Machine x={238} />
      </G>
      <G i={2}>
        <rect x="334" y="296" width="86" height="8" fill={p.toe} />
        <Door x={334} y={206} w={86} h={26} handle="h" />
        <Door x={334} y={232} w={86} h={30} handle="h" />
        <Door x={334} y={262} w={86} h={34} handle="h" />
      </G>
      <G v="growX" i={3}>
        <rect x="138" y="196" width="286" height="10" rx="1" fill={f.counter} />
        <Top x={138} y={196} w={286} h={10} />
        <rect x="138" y="205" width="286" height="1.5" fill={p.counterEdge} />
      </G>
      <G v="drop" i={4} shadow="drop">
        {[140, 210, 280, 350].map((x, k) => <Door key={x} x={x} y={54} w={70} h={80} side={k % 2 ? 'l' : 'r'} />)}
      </G>
      <G v="fade" i={5}>
        <rect x="150" y="152" width="120" height="3" rx="1.5" fill={p.metal} />
        <Shirt x={182} c="#c9d3d6" />
        <Shirt x={232} c={p.accentSoft} />
      </G>
      <G v="pop" i={6}>
        <rect x="350" y="174" width="50" height="22" rx="4" fill="#cdb594" />
        {[358, 368, 378, 388].map((x) => <rect key={x} x={x} y="176" width="1.2" height="18" fill="#b39a77" />)}
        <rect x="292" y="182" width="34" height="5" rx="2" fill="#f2efe9" />
        <rect x="294" y="187" width="30" height="5" rx="2" fill={p.accentSoft} />
        <rect x="292" y="192" width="34" height="4" rx="2" fill="#e6e0d7" />
      </G>
      <Glow x={140} y={134} w={280} h={28} i={8} />
    </>
  );
}

function Vanity() {
  const { p, id, f } = useArt();
  return (
    <>
      <G v="fade" i={0}>
        <rect x="120" y="30" width="240" height="274" fill={shade(p.splash, -0.25)} />
        {Array.from({ length: 12 }, (_, c) =>
          Array.from({ length: 5 }, (_, r) => (
            <g key={`${c}-${r}`}>
              <rect x={120.6 + c * 20} y={30.6 + r * 60} width="18.8" height={Math.min(58.8, 273.4 - r * 60)} rx="1" fill={shade(p.splash, (((c * 5 + r * 11) % 7) - 3) * 0.04)} />
              <rect x={122 + c * 20} y={32 + r * 60} width="2" height={Math.min(40, 270 - r * 60)} rx="1" fill="#fff" opacity="0.12" />
            </g>
          )),
        )}
      </G>
      <Pulse cx={240} cy={106} rx={88} ry={88} i={8} />
      <G v="pop" i={1} shadow="soft">
        <circle cx="240" cy="106" r="54" fill={p.hardware} />
        <circle cx="240" cy="106" r="50.5" fill={`url(#${id('mirror')})`} />
        <path d="M210 82 L228 64" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
        <path d="M217 97 L246 68" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
      </G>
      <G v="fade" i={2}>
        {[168, 312].map((x) => (
          <g key={x}>
            <rect x={x - 2} y="98" width="4" height="22" rx="2" fill={p.hardware} />
            <circle cx={x} cy="96" r="8" fill="#fff6e8" />
            <circle cx={x} cy="96" r="20" fill={`url(#${id('halo')})`} />
          </g>
        ))}
      </G>
      <G i={3} shadow="drop">
        <rect x="156" y="252" width="168" height="6" rx="3" fill="#000" opacity="0.06" />
        <rect x="146" y="188" width="188" height="9" rx="1" fill={f.counter} />
        <Top x={146} y={188} w={188} h={9} />
        <rect x="146" y="196" width="188" height="1.5" fill={p.counterEdge} />
        <rect x="150" y="197" width="90" height="50" rx="1" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
        <rect x="240" y="197" width="90" height="50" rx="1" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
        <rect x="180" y="203" width="30" height="2.5" rx="1.25" fill={p.hardware} />
        <rect x="270" y="203" width="30" height="2.5" rx="1.25" fill={p.hardware} />
      </G>
      <G v="pop" i={4}>
        <path d="M210 170 H270 Q270 188 252 188 H228 Q210 188 210 170 Z" fill="#fbfaf7" stroke={p.line} strokeWidth="1.5" />
        <path d="M280 188 V174 Q280 169 275 169 H266 V173" fill="none" stroke={p.hardware} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="290" y="172" width="12" height="16" rx="3" fill={p.ceramic} />
        <rect x="306" y="178" width="10" height="10" rx="2" fill={p.accentSoft} />
      </G>
      <Glow x={150} y={247} w={180} h={44} i={7} />
      <G v="pop" i={6}><Plant x={404} y={304} s={1.4} /></G>
    </>
  );
}

function MediaWall() {
  const { p, id, f } = useArt();
  const Case = ({ x }: { x: number }) => (
    <g>
      <rect x={x} y="52" width="72" height="248" rx="1" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
      <rect x={x + 6} y="58" width="60" height="236" fill={p.interior} />
      {[118, 180, 242].map((y) => <rect key={y} x={x + 6} y={y} width="60" height="5" fill={p.body} />)}
    </g>
  );
  return (
    <>
      <G v="growY" i={0}>
        <rect x="150" y="34" width="180" height="270" fill={p.woodShade} />
        {Array.from({ length: 22 }, (_, k) => <rect key={k} x={152 + k * 8.1} y="34" width="5.4" height="270" fill={f.wood} />)}
      </G>
      <G v="rise" i={1} shadow="soft"><Case x={36} /></G>
      <G v="rise" i={1} shadow="soft"><Case x={372} /></G>
      <Pulse cx={240} cy={136} rx={130} ry={88} i={5} />
      <G v="pop" i={3} shadow="drop">
        <rect x="168" y="94" width="144" height="82" rx="2" fill={`url(#${id('screen')})`} />
        <path d="M180 170 L250 100 H262 L192 170 Z" fill="#fff" opacity="0.05" />
        <rect x="198" y="184" width="84" height="6" rx="3" fill={p.dark} />
      </G>
      <G v="slide" i={2} shadow="drop">
        <rect x="116" y="258" width="248" height="6" rx="3" fill="#000" opacity="0.07" />
        <rect x="112" y="222" width="256" height="32" rx="2" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
        {Array.from({ length: 30 }, (_, k) => <rect key={k} x={118 + k * 8.2} y="226" width="1" height="24" fill={p.bodyShade} />)}
      </G>
      <G v="pop" i={4}>
        <rect x="46" y="98" width="8" height="20" rx="1" fill="#7f8f86" />
        <rect x="55" y="94" width="8" height="24" rx="1" fill="#c9a27c" />
        <rect x="64" y="100" width="8" height="18" rx="1" fill="#3f4448" />
        <circle cx="90" cy="168" r="11" fill={p.ceramic} />
        <rect x="384" y="162" width="16" height="18" rx="3" fill={p.accentSoft} />
        <rect x="404" y="226" width="40" height="16" rx="2" fill="#d7cdbf" />
        <rect x="408" y="218" width="32" height="8" rx="2" fill="#efe9df" />
        <Plant x={344} y={222} s={0.75} />
      </G>
    </>
  );
}

function Tile() {
  const { p, f } = useArt();
  const rows = 14;
  const tiles: { x: number; y: number; r: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const y = 286 - r * 19;
    const off = r % 2 ? -22 : 0;
    for (let x = 40 + off; x < 440; x += 44) tiles.push({ x: Math.max(40, x), y, r });
  }
  return (
    <>
      <rect x="40" y="39" width="400" height="265" fill={p.grout} />
      {Array.from({ length: rows }, (_, r) => (
        <G key={r} v="fade" i={r * 0.55}>
          {tiles.filter((t) => t.r === r).map((t) => {
            const w = Math.min(42, 440 - t.x - 2, t.x === 40 && r % 2 ? 20 : 42);
            return (
              <g key={t.x}>
                <rect x={t.x + 1} y={t.y + 1} width={w} height="17" rx="1.5" fill={shade(p.tile, (((t.x * 7 + r * 13) % 7) - 3) * 0.035)} />
                <rect x={t.x + 3} y={t.y + 3} width={w * 0.45} height="2" rx="1" fill="#fff" opacity="0.6" />
              </g>
            );
          })}
        </G>
      ))}
      <G v="pop" i={8}>
        <rect x="290" y="112" width="96" height="58" rx="2" fill={p.niche} />
        <rect x="290" y="112" width="96" height="6" fill="#000" opacity="0.06" />
        <rect x="290" y="164" width="96" height="6" fill={f.counter} />
        <rect x="304" y="132" width="14" height="32" rx="4" fill="#f4f1ec" />
        <rect x="322" y="138" width="14" height="26" rx="4" fill={p.accentSoft} />
        <rect x="340" y="128" width="12" height="36" rx="4" fill="#cdbfae" />
        <ellipse cx="368" cy="158" rx="10" ry="6" fill="#f7f4ef" />
      </G>
      <G v="rise" i={9}>
        <path d="M84 304 V282 H118 V304 Z" fill="#9aa5a9" />
        <rect x="80" y="278" width="42" height="5" rx="2" fill="#7f8a8e" />
        <path d="M130 304 l16 -10 h28 l-4 10 z" fill={p.metal} />
        <path d="M150 294 l6 -14 h6 l-4 14" fill={f.wood} />
      </G>
    </>
  );
}

function Bathroom() {
  const { p, id, f } = useArt();
  return (
    <>
      <G v="fade" i={0}>
        <rect x="36" y="20" width="226" height="284" fill={p.grout} />
        {Array.from({ length: 5 }, (_, c) =>
          Array.from({ length: 4 }, (_, r) => (
            <g key={`${c}-${r}`}>
              <rect x={38 + c * 45} y={22 + r * 71} width="43" height="69" rx="1" fill={shade(p.tile, (((c * 5 + r * 3) % 5) - 2) * 0.025)} />
              <rect x={40 + c * 45} y={24 + r * 71} width="18" height="2" rx="1" fill="#fff" opacity="0.4" />
            </g>
          )),
        )}
      </G>
      <G v="drop" i={1}>
        <rect x="148" y="0" width="4" height="46" fill={p.hardware} />
        <rect x="120" y="46" width="60" height="6" rx="3" fill={p.hardware} />
      </G>
      <g>
        {[128, 138, 148, 158, 168].map((x, k) => (
          <motion.line
            key={x}
            x1={x}
            x2={x - 4}
            y1="56"
            y2="300"
            stroke="#9fc0cc"
            strokeWidth="1.5"
            strokeDasharray="10 16"
            opacity="0.5"
            animate={{ strokeDashoffset: [0, -52] }}
            transition={{ duration: 1.1 + k * 0.08, repeat: Infinity, ease: 'linear' }}
          />
        ))}
      </g>
      <G v="pop" i={2}>
        <rect x="196" y="150" width="50" height="34" rx="1" fill={p.niche} />
        <rect x="196" y="180" width="50" height="4" fill={f.counter} />
        <rect x="204" y="160" width="10" height="20" rx="3" fill="#f4f1ec" />
        <rect x="218" y="164" width="10" height="16" rx="3" fill={p.accentSoft} />
      </G>
      <G v="fade" i={3}>
        <rect x="40" y="20" width="218" height="284" fill="#dbe8ec" opacity="0.22" />
        <path d="M70 280 L190 40 M96 280 L206 60" stroke="#fff" strokeWidth="3" opacity="0.35" />
        <rect x="256" y="20" width="5" height="284" fill={p.hardware} />
      </G>
      <G i={4} shadow="drop">
        <rect x="296" y="252" width="140" height="6" rx="3" fill="#000" opacity="0.06" />
        <rect x="290" y="196" width="152" height="8" rx="1" fill={f.counter} />
        <Top x={290} y={196} w={152} h={8} />
        <rect x="294" y="204" width="144" height="44" rx="1" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
        <rect x="350" y="210" width="32" height="2.5" rx="1.25" fill={p.hardware} />
        <path d="M344 186 H388 Q388 196 376 196 H356 Q344 196 344 186 Z" fill="#fbfaf7" stroke={p.line} strokeWidth="1.2" />
        <path d="M396 196 V178 Q396 173 391 173 H382 V177" fill="none" stroke={p.hardware} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </G>
      <G v="pop" i={5} shadow="soft">
        <rect x="328" y="58" width="76" height="100" rx="38" fill={p.hardware} />
        <rect x="331" y="61" width="70" height="94" rx="35" fill={`url(#${id('mirror')})`} />
        <path d="M346 92 L366 72" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.5" />
      </G>
      <Glow x={294} y={248} w={144} h={40} i={7} />
    </>
  );
}

function Closet() {
  const { p, f } = useArt();
  const tones = ['#c9b8a3', '#8a9a8b', '#e4ddd1', '#5d6066', '#b48b6a', '#d6c9b8'];
  const Garment = ({ x, c, h }: { x: number; c: string; h: number }) => (
    <g>
      <path d={`M${x} 74 l-8 6 h16 Z`} fill="none" stroke={p.metal} strokeWidth="1.2" />
      <rect x={x - 8} y="80" width="16" height={h} rx="3" fill={c} />
    </g>
  );
  return (
    <>
      <G i={0} shadow="drop">
        <rect x="56" y="34" width="368" height="270" rx="2" fill={f.front} stroke={p.bodyShade} strokeWidth="1.5" />
        {[[64, 116], [188, 104], [300, 116]].map(([x, w]) => <rect key={x} x={x} y="42" width={w} height="254" fill={p.interior} />)}
      </G>
      <Glow x={64} y={42} w={116} h={36} i={1} />
      <Glow x={188} y={42} w={104} h={36} i={1} />
      <Glow x={300} y={42} w={116} h={36} i={1} />
      <G v="growX" i={2}>
        <rect x="66" y="72" width="112" height="3" rx="1.5" fill={p.metal} />
        <rect x="302" y="72" width="112" height="3" rx="1.5" fill={p.metal} />
        {[96, 148, 200].map((y) => <rect key={y} x="188" y={y} width="104" height="5" fill={p.body} />)}
        <rect x="64" y="244" width="116" height="5" fill={p.body} />
      </G>
      <G v="slide" i={3}>
        {tones.map((c, k) => <Garment key={k} x={80 + k * 17} c={c} h={k % 2 ? 110 : 128} />)}
      </G>
      <G v="slide" i={4}>
        {['#3f4448', '#b9a58c', '#7d6a5a', '#d8d0c4', '#8a9a8b'].map((c, k) => <Garment key={k} x={318 + k * 20} c={c} h={168 - (k % 2) * 14} />)}
      </G>
      <G v="rise" i={5}>
        {[96, 148].map((y, r) =>
          [0, 1].map((k) => (
            <g key={`${y}-${k}`}>
              <rect x={200 + k * 46} y={y - 18} width="36" height="6" rx="2" fill={tones[(r * 2 + k) % 6]} />
              <rect x={200 + k * 46} y={y - 12} width="36" height="6" rx="2" fill={tones[(r * 2 + k + 2) % 6]} />
              <rect x={200 + k * 46} y={y - 6} width="36" height="6" rx="2" fill={tones[(r * 2 + k + 4) % 6]} />
            </g>
          )),
        )}
        <rect x="210" y="176" width="22" height="24" rx="3" fill={p.accentSoft} />
        <rect x="246" y="186" width="30" height="14" rx="3" fill="#d6c9b8" />
      </G>
      <G i={6}>
        <Door x={188} y={205} w={104} h={30} handle="h" />
        <Door x={188} y={235} w={104} h={30} handle="h" />
        <Door x={188} y={265} w={104} h={31} handle="h" />
        {[78, 106, 134, 160].map((x, k) => (
          <path key={x} d={`M${x} 244 q0 -9 9 -9 h6 v9 z`} fill={k % 2 ? '#3f4448' : '#b48b6a'} />
        ))}
      </G>
    </>
  );
}

const SCENES = {
  'kitchen-installation': { C: Kitchen, label: 'Illustration of a fitted kitchen', look: SIGNATURE.forest },
  'cabinet-installation': { C: Laundry, label: 'Illustration of a laundry room with cabinets', look: SIGNATURE.harbor },
  'floating-shelves': { C: Shelves, label: 'Illustration of floating shelves with lighting', look: SIGNATURE.clay },
  'bathroom-vanities': { C: Vanity, label: 'Illustration of a floating vanity and round mirror', look: SIGNATURE.emerald },
  'entertainment-centers': { C: MediaWall, label: 'Illustration of a media wall with a slatted panel', look: SIGNATURE.olive },
  tile: { C: Tile, label: 'Illustration of a tiled wall with a shower niche', look: SIGNATURE.zellige },
  'bathroom-renovation': { C: Bathroom, label: 'Illustration of a walk-in shower and vanity', look: SIGNATURE.blush },
  'closets-built-ins': { C: Closet, label: 'Illustration of a built-in wardrobe', look: SIGNATURE.walnut },
} as const;

export type Scene = keyof typeof SCENES;
export const hasScene = (k: string): k is Scene => k in SCENES;

/** With no palette the scene wears its own signature look. */
export default function Art({ scene, palette, tweak, className }: { scene: Scene; palette?: PaletteKey | Palette; tweak?: Partial<Palette>; className?: string }) {
  const { C, label, look } = SCENES[scene];
  const base: Palette = palette === undefined ? look : typeof palette === 'string' ? PALETTES[palette] : palette;
  const p = { ...base, ...tweak };
  return (
    <Frame label={label} palette={p} className={className}>
      <C />
    </Frame>
  );
}
