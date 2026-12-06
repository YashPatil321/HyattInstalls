import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import Embers from '@/components/site/Embers';
import QuoteForm from '@/components/site/QuoteForm';
import Reveal from '@/components/site/Reveal';
import { SERVICE_ICONS } from '@/components/site/icons';
import { BUSINESS, SERVICES, serviceByKey } from '@/lib/catalog';

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const s = serviceByKey((await params).slug);
  if (!s) return {};
  return { title: `${s.title} in ${BUSINESS.area}`, description: s.blurb };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const s = serviceByKey((await params).slug);
  if (!s) notFound();
  const Icon = SERVICE_ICONS[s.key];
  const others = SERVICES.filter((x) => x.key !== s.key).slice(0, 4);

  return (
    <>
      <section className="grain relative overflow-hidden pt-16">
        <div className="animate-heat absolute -right-32 -top-48 -z-10 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(255,138,61,0.2),transparent_68%)]" />
        <Embers className="absolute inset-0 h-full w-full" density={0.6} intensity={0.75} />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20">
          <Link href="/#services" className="inline-flex items-center gap-1.5 text-[13.5px] text-ink-2 hover:text-ink"><ArrowLeft className="h-4 w-4" /> All services</Link>
          <div className="mt-8 flex items-center gap-3">
            <span className="bg-fire grid h-12 w-12 place-items-center rounded-2xl text-white shadow-[0_12px_30px_-12px_rgba(240,90,26,0.8)]"><Icon className="h-6 w-6" /></span>
            <span className="text-[13px] font-medium uppercase tracking-[0.16em] text-ember">{s.group === 'bath' ? 'Bathroom' : 'Installation'}</span>
          </div>
          <h1 className="animate-rise mt-6 max-w-4xl text-[42px] font-semibold leading-[1.03] tracking-[-0.035em] sm:text-[64px]">{s.title}</h1>
          <p className="animate-rise mt-6 max-w-2xl text-[17px] leading-relaxed text-ink-2 [animation-delay:100ms]">{s.long}</p>
        </div>
      </section>

      <section className="pb-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <h2 className="text-[22px] font-semibold tracking-[-0.02em]">What's included</h2>
            <ul className="mt-6 grid gap-3">
              {s.points.map((p) => (
                <li key={p} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-5 py-4 text-[15px]">
                  <span className="bg-fire grid h-6 w-6 shrink-0 place-items-center rounded-full"><Check className="h-3.5 w-3.5 text-white" /></span>
                  {p}
                </li>
              ))}
            </ul>
            <h3 className="mt-12 text-[14px] font-medium uppercase tracking-[0.14em] text-ink-3">Also popular</h3>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {others.map((o) => (
                <li key={o.key}>
                  <Link href={`/services/${o.key}`} className="group flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-[14.5px] hover:border-ember-2/50">
                    {o.title} <ArrowUpRight className="h-4 w-4 text-ink-3 group-hover:text-ember" />
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <div id="quote" className="scroll-mt-24">
              <QuoteForm defaultService={s.key} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
