'use client';

import { Fragment } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** A headline whose words rise in one after another. Words wrapped in *stars* are set in the accent italic. */
export default function Headline({ text, className = '' }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  return (
    <h1 className={className} aria-label={text.replace(/\*/g, '')}>
      {words.map((w, i) => {
        const em = w.startsWith('*');
        return (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.1em] align-bottom" aria-hidden>
              <motion.span
                className={`inline-block ${em ? 'italic text-ember' : ''}`}
                initial={reduce ? false : { y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease: [0.2, 0.7, 0.2, 1] }}
              >
                {w.replace(/\*/g, '')}
              </motion.span>
            </span>
            {i < words.length - 1 && ' '}
          </Fragment>
        );
      })}
    </h1>
  );
}
