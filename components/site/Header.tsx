'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { Logo } from './Flame';
import { BUSINESS } from '@/lib/catalog';

const NAV = [
  { href: '/#services', label: 'Services' },
  { href: '/#process', label: 'How it works' },
  { href: '/#partner', label: 'SolidHauz' },
  { href: '/#faq', label: 'FAQ' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`no-print fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-line/80 bg-paper/80 backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label={`${BUSINESS.name} home`}><Logo /></Link>
        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-[14px] text-ink-2 transition-colors hover:text-ink">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {BUSINESS.phone && (
            <a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[14px] text-ink-2 hover:text-ink lg:inline-flex">
              <Phone className="h-4 w-4" /> {BUSINESS.phone}
            </a>
          )}
          <Link href="/#quote" className="bg-fire rounded-full px-4 py-2 text-[14px] font-medium text-white shadow-[0_8px_24px_-8px_rgba(240,90,26,0.6)] transition-transform hover:-translate-y-0.5">
            Free quote
          </Link>
          <button onClick={() => setOpen((o) => !o)} className="rounded-full p-2 text-ink md:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line bg-paper px-5 py-3 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block py-3 text-[16px] text-ink">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
