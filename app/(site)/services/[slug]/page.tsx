import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import QuoteForm from '@/components/site/QuoteForm';
import Reveal from '@/components/site/Reveal';
import Shot from '@/components/site/Shot';
import { BUSINESS, SERVICES, serviceByKey } from '@/lib/catalog';
import { listPhotosSafe, photoFor } from '@/lib/gallery';

export const revalidate = 60;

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
  const others = SERVICES.filter((x) => x.key !== s.key).slice(0, 3);
  const photos = await listPhotosSafe();
  const mine = photos.filter((p) => p.service === s.key);

  return (
    <>
      <section>
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 md:grid-cols-2 md:pt-16">
          <div>
            <Link href="/#services" className="inline-flex items-center gap-1.5 text-[13.5px] text-ink-2 hover:text-ink"><ArrowLeft className="h-4 w-4" /> All services</Link>
            <p className="mt-10 text-[13px] font-medium text-ember">{s.group === 'bath' ? 'Bathrooms' : 'Installation'}</p>
            <h1 className="animate-rise mt-3 font-serif text-[50px] leading-[1] tracking-[-0.01em] sm:text-[68px]">{s.title}</h1>
            <p className="animate-rise mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2 [animation-delay:80ms]">{s.long}</p>
            <a href="#quote" className="bg-fire group mt-9 inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white">
              Get a quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
          <div className="animate-rise [animation-delay:120ms]">
            <Shot photo={mine[0]} render={s.image} alt={s.title} priority pad="p-10" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/4.4] rounded-[28px]" />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <h2 className="font-serif text-[36px] leading-tight sm:text-[44px]">What's included</h2>
            <p className="mt-3 max-w-sm text-[15px] text-ink-2">Every job is scoped in writing before we start, so you know exactly what you're getting.</p>
          </Reveal>
          <Reveal delay={0.06}>
            <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
              {s.points.map((p) => (
                <li key={p} className="flex items-center gap-3 border-b border-line py-4 text-[15.5px]">
                  <Check className="h-4 w-4 shrink-0 text-ember" /> {p}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {mine.length > 1 && (
        <section className="border-t border-line py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-[36px] leading-tight sm:text-[44px]">Recent {s.short.toLowerCase()} work</h2>
              <Link href={`/gallery?service=${s.key}`} className="inline-flex items-center gap-1.5 text-[15px] font-medium hover:text-ember">See all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {mine.slice(1, 7).map((p) => (
                <div key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-bone">
                  <Image src={p.url} alt={p.caption || s.title} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="quote" className="scroll-mt-20 border-t border-line bg-bone py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="text-[13px] font-medium text-ember">Free quote</p>
            <h2 className="mt-3 font-serif text-[36px] leading-tight sm:text-[44px]">Let's talk about your {s.short.toLowerCase()}.</h2>
            <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-ink-2">Send a few details and we'll call you back, usually the same day.</p>
          </Reveal>
          <Reveal delay={0.06}>
            <QuoteForm defaultService={s.key} />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-serif text-[32px]">Other things we do</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {others.map((o) => (
              <Link key={o.key} href={`/services/${o.key}`} className="group">
                <Shot photo={photoFor(photos, o.key)} render={o.image} alt={o.title} hover pad="p-6" sizes="(min-width: 640px) 33vw, 100vw" className="aspect-[4/3] rounded-[18px]" />
                <p className="mt-3 flex items-center justify-between text-[16px] font-medium">
                  {o.title} <ArrowRight className="h-4 w-4 text-ink-3 transition-all group-hover:translate-x-0.5 group-hover:text-ember" />
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
