'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import Art from './art/Art';
import { PALETTES, STYLES, type PaletteKey } from './art/palettes';

const CYCLE_MS = 5200;

/** Pick a look and watch the same kitchen re-finish itself. Auto-plays until touched. */
export default function StyleExplorer() {
  const [active, setActive] = useState<PaletteKey>('oak');
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => {
      const i = STYLES.findIndex((s) => s.key === active);
      setActive(STYLES[(i + 1) % STYLES.length].key);
    }, CYCLE_MS);
    return () => clearTimeout(t);
  }, [active, auto]);

  const style = STYLES.find((s) => s.key === active)!;

  return (
    <div className="grid items-center gap-10 md:grid-cols-[1.25fr_1fr] md:gap-14">
      <div className="relative">
        <div className="animate-glow absolute -inset-8 -z-10 rounded-[48px] bg-[radial-gradient(ellipse_at_50%_60%,rgba(234,88,12,0.12),transparent_65%)] blur-2xl" />
        <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-[0_40px_80px_-50px_rgba(28,25,23,0.35)]">
          <Art scene="kitchen-installation" palette={active} />
        </div>
      </div>

      <div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Kitchen styles">
          {STYLES.map((s) => {
            const p = PALETTES[s.key];
            const on = s.key === active;
            return (
              <button
                key={s.key}
                role="tab"
                aria-selected={on}
                onClick={() => { setActive(s.key); setAuto(false); }}
                className={`relative flex items-center gap-2 overflow-hidden rounded-full border py-1.5 pl-1.5 pr-3.5 text-[13.5px] transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-2 hover:border-ink/30 hover:text-ink'}`}
              >
                <span className="flex h-6 w-6 overflow-hidden rounded-full ring-1 ring-black/10">
                  <span className="h-full w-1/2" style={{ background: p.body }} />
                  <span className="h-full w-1/2" style={{ background: p.hardware }} />
                </span>
                {s.name}
                {on && auto && (
                  <motion.span
                    key={`bar-${s.key}`}
                    className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-flame"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: CYCLE_MS / 1000, ease: 'linear' }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={style.key}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
            className="mt-8"
          >
            <h3 className="font-serif text-[36px] leading-tight">{style.name}</h3>
            <p className="mt-3 max-w-md text-[16px] leading-relaxed text-ink-2">{style.mood}</p>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {style.details.map((d) => (
                <li key={d} className="flex items-center gap-2 text-[14.5px]"><Check className="h-4 w-4 shrink-0 text-ember" /> {d}</li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
        <p className="mt-8 text-[13.5px] text-ink-3">Ideas to start from, not a catalog. We install whatever cabinets, tile and hardware you choose.</p>
      </div>
    </div>
  );
}
