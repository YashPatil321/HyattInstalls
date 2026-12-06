'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';

const LINES = [
  ['Remove existing cabinets & haul away', '$650'],
  ['Set 14 base & wall cabinets, level & scribe', '$2,800'],
  ['Panels, fillers & crown', '$720'],
  ['Hardware & door adjustment', '$380'],
];

/** A sample of the online quote customers receive: lines fill in, then it gets accepted. */
export default function QuotePreview() {
  const reduce = useReducedMotion();
  const step = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 8 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.6 },
    transition: { delay: 0.2 + i * 0.18, duration: 0.5, ease: [0.2, 0.7, 0.2, 1] as const },
  });
  return (
    <div className="relative max-w-[380px]" aria-label="Example of an online quote">
      <div className="rotate-[-1.5deg] rounded-[20px] border border-line bg-white p-6 shadow-[0_40px_80px_-50px_rgba(28,25,23,0.45)]">
        <p className="font-serif text-[22px]">Quote Q-1042</p>
        <p className="mt-0.5 text-[12.5px] text-ink-3">Kitchen installation · sample</p>
        <ul className="mt-5 space-y-2.5 border-t border-line pt-4">
          {LINES.map(([d, a], i) => (
            <motion.li key={d} {...step(i)} className="flex justify-between gap-4 text-[13px]">
              <span className="text-ink-2">{d}</span>
              <span className="tabular-nums">{a}</span>
            </motion.li>
          ))}
        </ul>
        <motion.div {...step(4)} className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="text-[13px] text-ink-2">Total</span>
          <span className="font-serif text-[26px]">$4,550</span>
        </motion.div>
        <motion.div {...step(5)} className="mt-4 flex items-center justify-center gap-2 rounded-full bg-ember py-2.5 text-[13.5px] font-medium text-white">
          <Check className="h-4 w-4" /> Accepted online
        </motion.div>
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.6, rotate: -20 }}
        whileInView={{ opacity: 1, scale: 1, rotate: -8 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ delay: 1.4, type: 'spring', stiffness: 260, damping: 16 }}
        className="absolute -right-4 -top-4 grid h-16 w-16 place-items-center rounded-full border-2 border-ember bg-white text-center text-[10px] font-semibold uppercase leading-tight tracking-wider text-ember shadow-sm"
      >
        No<br />surprises
      </motion.div>
    </div>
  );
}
