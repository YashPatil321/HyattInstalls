'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { Logo } from './Brand';
import { BUSINESS } from '@/lib/catalog';

const NAV = [
  { href: '/#services', label: 'Services' },
  { href: '/#ideas', label: 'Ideas' },
  { href: '/#process', label: 'Process' },
  { href: '/gallery', label: 'Our work' },
  { href: '/#faq', label: 'FAQ' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`no-print fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? 'border-b border-line bg-paper/90 backdrop-blur-lg' : 'border-b border-transparent'}`}>
      <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" aria-label={`${BUSINESS.name} home`}><Logo /></Link>
        <nav className="hidden items-center gap-9 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="text-[14px] text-ink-2 transition-colors hover:text-ink">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {BUSINESS.phone && (
            <a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="hidden items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink lg:inline-flex">
              <Phone className="h-4 w-4" /> {BUSINESS.phone}
            </a>
          )}
          <Link href="/#quote" className="whitespace-nowrap rounded-full bg-ink px-4 py-2 text-[14px] font-medium text-white transition-colors hover:bg-black">
            Get a quote
          </Link>
          <button onClick={() => setOpen((o) => !o)} className="-mr-2 rounded-full p-2 text-ink md:hidden" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t border-line px-5 pb-4 pt-2 md:hidden">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block border-b border-line/60 py-3.5 text-[16px] text-ink last:border-0">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
