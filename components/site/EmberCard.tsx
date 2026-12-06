'use client';

import type { HTMLAttributes, PointerEvent } from 'react';

/** A card with a warm glow that follows the pointer (see .ember-card). */
export default function EmberCard({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div onPointerMove={onMove} className={`ember-card ${className}`} {...rest}>
      {children}
    </div>
  );
}
