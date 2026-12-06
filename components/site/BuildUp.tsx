'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';

const STEPS = [
  { title: 'It arrives in pieces', body: 'Boxes, panels, doors and hardware: a kitchen shows up as hundreds of parts.' },
  { title: 'We set it straight', body: 'Every box is leveled, shimmed and screwed to the wall and to its neighbor, then scribed to your walls.' },
  { title: 'You get a finished room', body: 'Doors aligned, drawers adjusted, fillers and panels tight. We clean up and walk it with you.' },
];

/**
 * The install, told in one picture: as the section scrolls, an exploded
 * cabinet run comes together into the finished kitchen.
 */
export default function BuildUp() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const finished = useTransform(scrollYProgress, [0.25, 0.7], [0, 1]);
  const parts = useTransform(scrollYProgress, [0.25, 0.7], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.96, 1.02]);
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(v < 0.3 ? 0 : v < 0.66 ? 1 : 2));

  if (reduce) {
    return (
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 sm:px-8 md:grid-cols-2">
        <Steps active={2} />
        <div className="relative aspect-[5/4] rounded-[28px] bg-bone">
          <Image src="/img/render-kitchen.webp" alt="A finished kitchen run" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain p-8" />
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-screen items-center">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-8 md:grid-cols-[0.85fr_1.15fr]">
          <Steps active={step} />
          <motion.div style={{ scale }} className="relative aspect-[5/4] overflow-hidden rounded-[28px] bg-bone">
            <div className="absolute inset-x-[15%] bottom-[8%] h-[30%] rounded-full bg-[radial-gradient(ellipse,rgba(234,88,12,0.18),transparent_70%)] blur-2xl animate-glow" />
            <motion.div style={{ opacity: parts }} className="absolute inset-0">
              <Image src="/img/render-kitchen-o.webp" alt="Cabinet parts before install" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-contain p-6 sm:p-10" />
            </motion.div>
            <motion.div style={{ opacity: finished }} className="absolute inset-0">
              <Image src="/img/render-kitchen.webp" alt="The same kitchen, installed" fill sizes="(min-width: 768px) 55vw, 100vw" className="object-contain p-6 sm:p-10" />
            </motion.div>
            <div className="absolute left-5 top-5 rounded-full bg-white/80 px-3 py-1 text-[12px] text-ink-2 backdrop-blur">
              {step === 0 ? 'Delivered' : step === 1 ? 'Installing' : 'Installed'}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function Steps({ active }: { active: number }) {
  return (
    <div>
      <p className="text-[13px] font-medium text-ember">What installing really means</p>
      <h2 className="mt-3 font-serif text-[40px] leading-[1.05] tracking-[-0.01em] sm:text-[54px]">From a pile of parts to a kitchen you love.</h2>
      <ol className="mt-10 space-y-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className={`flex gap-4 transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-35'}`}>
            <span className={`mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] transition-colors duration-500 ${i === active ? 'border-ember bg-ember text-white' : 'border-line text-ink-3'}`}>{i + 1}</span>
            <div>
              <p className="text-[17px] font-medium">{s.title}</p>
              <p className="mt-1 max-w-sm text-[15px] leading-relaxed text-ink-2">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
