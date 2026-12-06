import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import Headline from '@/components/site/Headline';
import QuoteForm from '@/components/site/QuoteForm';
import Reveal from '@/components/site/Reveal';
import Shot from '@/components/site/Shot';
import Art, { type Scene } from '@/components/site/art/Art';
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
  const scene = s.key as Scene;
  const i = SERVICES.findIndex((x) => x.key === s.key);
  const others = [1, 2, 3].map((n) => SERVICES[(i + n) % SERVICES.length]);
  const photos = await listPhotosSafe();
  const mine = photos.filter((p) => p.service === s.key);

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-24 pt-10 sm:px-8 md:grid-cols-[1fr_1.1fr] md:pt-16">
          <div>
            <Link href="/#services" className="group inline-flex items-center gap-1.5 text-[13.5px] text-ink-2 hover:text-ink">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> All services
            </Link>
            <p className="animate-rise mt-10 text-[13px] font-medium text-ember">{s.group === 'bath' ? 'Bathrooms' : 'Installation'}</p>
            <Headline text={s.title} className="mt-3 font-serif text-[52px] leading-[1] tracking-[-0.01em] sm:text-[70px]" />
            <p className="animate-rise mt-6 max-w-lg text-[17px] leading-relaxed text-ink-2 [animation-delay:300ms]">{s.long}</p>
            <div className="animate-rise mt-9 flex flex-wrap gap-3 [animation-delay:400ms]">
              <a href="#quote" className="bg-fire group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(194,65,12,0.7)] transition-all hover:-translate-y-0.5">
                Get a quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a href="#ideas" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-[15px] transition-colors hover:border-ink/25">See ideas</a>
            </div>
          </div>
          <div className="animate-rise relative [animation-delay:120ms]">
            <div className="animate-glow absolute -inset-8 -z-10 rounded-[48px] bg-[radial-gradient(ellipse_at_50%_65%,rgba(234,88,12,0.14),transparent_62%)] blur-2xl" />
            <Shot
              photo={mine[0]}
              fallback={<Art scene={scene} />}
              alt={s.title}
              priority
              sizes="(min-width: 768px) 55vw, 100vw"
              className="aspect-[4/3.4] rounded-[28px] border border-line shadow-[0_50px_90px_-60px_rgba(28,25,23,0.5)]"
            />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-white py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="text-[13px] font-medium text-ember">The scope</p>
            <h2 className="mt-3 font-serif text-[40px] leading-tight sm:text-[48px]">What's included</h2>
            <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-ink-2">Every job is scoped in writing before we start, so you know exactly what you're getting.</p>
          </Reveal>
          <ul className="grid border-t border-line sm:grid-cols-2 sm:gap-x-10">
            {s.points.map((p, k) => (
              <li key={p} className="border-b border-line">
                <Reveal delay={k * 0.05} className="flex items-center gap-3 py-4 text-[15.5px]">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#fff1e8]"><Check className="h-3.5 w-3.5 text-ember" /></span> {p}
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="ideas" className="scroll-mt-20 border-t border-line bg-bone py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="max-w-xl">
            <p className="text-[13px] font-medium text-ember">Inspiration</p>
            <h2 className="mt-3 font-serif text-[40px] leading-tight sm:text-[48px]">Three ideas to start from.</h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-ink-2">Not sure about finishes yet? These are looks we install often. Bring your own and we'll install that instead.</p>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {s.ideas.map((idea, k) => (
              <Reveal key={idea.title} delay={k * 0.08} className="h-full">
                <div className="group h-full overflow-hidden rounded-[22px] border border-line bg-white transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(28,25,23,0.45)]">
                  <div className="overflow-hidden border-b border-line">
                    <div className="transition-transform duration-700 ease-out group-hover:scale-[1.04]">
                      <Art scene={scene} palette={idea.palette} tweak={idea.tweak} />
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-[18px] font-medium">{idea.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{idea.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {mine.length > 1 && (
        <section className="border-t border-line bg-white py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-serif text-[40px] leading-tight sm:text-[48px]">Recent {s.short.toLowerCase()} work</h2>
              <Link href={`/gallery?service=${s.key}`} className="group inline-flex items-center gap-1.5 text-[15px] font-medium">See all <ArrowRight className="h-4 w-4 text-ember transition-transform group-hover:translate-x-1" /></Link>
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {mine.slice(1, 7).map((p, k) => (
                <Reveal key={p.id} delay={k * 0.05} className="group relative aspect-[4/3] overflow-hidden rounded-[18px] bg-bone">
                  <Image src={p.url} alt={p.caption || s.title} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="quote" className="scroll-mt-20 border-t border-line bg-white py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="text-[13px] font-medium text-ember">Free quote</p>
            <h2 className="mt-3 font-serif text-[40px] leading-tight sm:text-[48px]">Let's talk about your {s.short.toLowerCase()}.</h2>
            <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-ink-2">Send a few details and we'll call you back, usually the same day.</p>
          </Reveal>
          <Reveal delay={0.06}>
            <QuoteForm defaultService={s.key} />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal><h2 className="font-serif text-[36px] sm:text-[42px]">Other things we do</h2></Reveal>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {others.map((o, k) => (
              <Reveal key={o.key} delay={k * 0.07}>
                <Link href={`/services/${o.key}`} className="group block">
                  <Shot
                    photo={photoFor(photos, o.key)}
                    fallback={<Art scene={o.key as Scene} />}
                    alt={o.title}
                    hover
                    sizes="(min-width: 640px) 33vw, 100vw"
                    className="aspect-[4/3] rounded-[18px] ring-1 ring-line"
                  />
                  <p className="mt-4 flex items-center justify-between text-[16px] font-medium">
                    {o.title}
                    <span className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink-3 transition-all duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-white"><ArrowUpRight className="h-4 w-4" /></span>
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
