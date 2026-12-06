import Link from 'next/link';
import { Logo } from './Flame';
import { BUSINESS, SERVICES } from '@/lib/catalog';

export default function Footer() {
  return (
    <footer className="no-print border-t border-line bg-bone/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-[14px] leading-relaxed text-ink-2">{BUSINESS.tagline}</p>
          <p className="mt-4 text-[13px] text-ink-3">
            Serving {BUSINESS.area}.{BUSINESS.license ? ` Lic. #${BUSINESS.license}.` : ''} Install partner for{' '}
            <a href={BUSINESS.partnerUrl} className="underline decoration-line underline-offset-4 hover:text-ink" target="_blank" rel="noreferrer">SolidHauz</a> custom cabinetry.
          </p>
        </div>
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-3">Services</p>
          <ul className="mt-4 space-y-2 text-[14px]">
            {SERVICES.map((s) => (
              <li key={s.key}><Link href={`/services/${s.key}`} className="text-ink-2 hover:text-ink">{s.title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-ink-3">Contact</p>
          <ul className="mt-4 space-y-2 text-[14px] text-ink-2">
            {BUSINESS.phone && <li><a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="hover:text-ink">{BUSINESS.phone}</a></li>}
            {BUSINESS.email && <li><a href={`mailto:${BUSINESS.email}`} className="hover:text-ink">{BUSINESS.email}</a></li>}
            <li><Link href="/#quote" className="hover:text-ink">Request a free quote</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-5 text-[12.5px] text-ink-3 sm:px-8">
          <span>© {new Date().getFullYear()} {BUSINESS.name}. All rights reserved.</span>
          <Link href="/dashboard" className="hover:text-ink">Owner login</Link>
        </div>
      </div>
    </footer>
  );
}
