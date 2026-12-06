import Link from 'next/link';
import { Logo } from './Brand';
import { BUSINESS, SERVICES } from '@/lib/catalog';

export default function Footer() {
  return (
    <footer className="no-print border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-ink-2">
            Kitchen, cabinet and bathroom installation in {BUSINESS.area}.
          </p>
          <p className="mt-3 text-[13px] text-ink-3">
            Install partner for <a href={BUSINESS.partnerUrl} className="underline decoration-line underline-offset-4 hover:text-ink" target="_blank" rel="noreferrer">SolidHauz</a> custom cabinetry.
            {BUSINESS.license ? ` Lic. #${BUSINESS.license}.` : ''}
          </p>
        </div>
        <div>
          <p className="text-[13px] font-medium text-ink">Services</p>
          <ul className="mt-4 space-y-2.5 text-[14px]">
            {SERVICES.map((s) => (
              <li key={s.key}><Link href={`/services/${s.key}`} className="text-ink-2 hover:text-ink">{s.title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[13px] font-medium text-ink">Get in touch</p>
          <ul className="mt-4 space-y-2.5 text-[14px] text-ink-2">
            {BUSINESS.phone && <li><a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="hover:text-ink">{BUSINESS.phone}</a></li>}
            {BUSINESS.email && <li><a href={`mailto:${BUSINESS.email}`} className="hover:text-ink">{BUSINESS.email}</a></li>}
            <li><Link href="/#quote" className="hover:text-ink">Request a quote</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-6 text-[12.5px] text-ink-3 sm:px-8">
        <span>© {new Date().getFullYear()} {BUSINESS.name}</span>
        <Link href="/dashboard" className="hover:text-ink">Owner login</Link>
      </div>
    </footer>
  );
}
