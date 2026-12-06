import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Phone, Ruler, ShieldCheck, Sparkles } from 'lucide-react';
import BuildUp from '@/components/site/BuildUp';
import Headline from '@/components/site/Headline';
import QuoteForm from '@/components/site/QuoteForm';
import QuotePreview from '@/components/site/QuotePreview';
import Reveal from '@/components/site/Reveal';
import Shot from '@/components/site/Shot';
import StyleExplorer from '@/components/site/StyleExplorer';
import Art, { type Scene } from '@/components/site/art/Art';
import { FlameMark } from '@/components/site/Flame';
import { BUSINESS, SERVICES } from '@/lib/catalog';
import { listPhotosSafe, photoFor } from '@/lib/gallery';

export const revalidate = 60;

const PROCESS = [
  { title: 'A quick call', body: 'Tell us about the room and what you have in mind. We reply the same day, usually within a few hours.' },
  { title: 'We come measure', body: 'A free visit to look at the space, check walls and floors, and talk through options in person.' },
  { title: 'A clear written quote', body: 'Line by line, with nothing hidden. Review it and accept it online whenever you are ready.' },
  { title: 'Install day', body: 'A tidy crew that shows up when we said, protects your floors, and cleans up before we leave.' },
];

const STANDARDS = [
  { icon: Ruler, title: 'Level, plumb and square', body: 'Every box is set off a laser line and shimmed until the reveals run straight.' },
  { icon: ShieldCheck, title: 'Licensed and insured', body: 'Fully covered on every job, with a 1-year workmanship guarantee.' },
  { icon: Sparkles, title: 'We leave it clean', body: 'Floors protected while we work and swept when we go. You come home to a finished room.' },
];

const FAQ = [
  { q: 'Do you supply the cabinets?', a: 'We install what you buy (big-box, online flat-pack or custom), and we install for SolidHauz, who build custom cabinetry. If you have not chosen yet, we are happy to point you in the right direction.' },
  { q: 'How soon can you start?', a: 'Most installs are booked one to three weeks out. Small jobs like shelves or a vanity can often be done sooner.' },
  { q: 'How long does a kitchen take?', a: 'A typical kitchen is two to four days of cabinet work. Tile, tops and appliances add time, and we give you a schedule with the quote.' },
  { q: 'Do I need to be home?', a: 'Only for the walkthroughs at the start and the end. In between we just need access and somewhere to stage the boxes.' },
  { q: 'What does the quote include?', a: 'Every line of labor and material, the deposit to hold your date, and what is excluded. No surprises after we start.' },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-medium text-ember">{children}</p>;
}

export default async function Home() {
  const photos = await listPhotosSafe();
  const hero = photos.find((p) => p.featured) ?? null;
  const gallery = [...photos.filter((p) => p.featured && p !== hero), ...photos.filter((p) => !p.featured)].slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-12 sm:px-8 md:grid-cols-[1fr_1.1fr] md:pb-32 md:pt-20">
          <div>
            <p className="animate-rise mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-[12.5px] text-ink-2 md:mt-0">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember opacity-60" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-ember" />
              </span>
              Now booking installs across {BUSINESS.area.split(' &')[0]}
            </p>
            <Headline text="Your kitchen, *installed* with care." className="mt-6 font-serif text-[54px] leading-[0.98] tracking-[-0.015em] sm:text-[76px]" />
            <p className="animate-rise mt-7 max-w-md text-[17px] leading-relaxed text-ink-2 [animation-delay:450ms]">
              Kitchens, cabinets, vanities, tile and built-ins, installed carefully, cleanly and on schedule. One small crew, from the first measure to the last hinge.
            </p>
            <div className="animate-rise mt-9 flex flex-wrap items-center gap-3 [animation-delay:550ms]">
              <a href="#quote" className="bg-fire group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white shadow-[0_14px_30px_-14px_rgba(194,65,12,0.7)] transition-all hover:-translate-y-0.5">
                Get a free quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              {BUSINESS.phone ? (
                <a href={`tel:${BUSINESS.phone}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-[15px] transition-colors hover:border-ink/25">
                  <Phone className="h-4 w-4" /> {BUSINESS.phone}
                </a>
              ) : (
                <a href="#services" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-[15px] transition-colors hover:border-ink/25">See what we do</a>
              )}
            </div>
            <ul className="animate-rise mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-ink-2 [animation-delay:650ms]">
              {['Free in-home measure', 'Written, itemized quotes', '1-year workmanship guarantee'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-ember" /> {t}</li>
              ))}
            </ul>
          </div>

          {/* Composition: the big picture plus two smaller scenes floating beside it. */}
          <div className="relative">
            <div className="animate-glow absolute -inset-10 -z-10 rounded-[56px] bg-[radial-gradient(ellipse_at_55%_65%,rgba(234,88,12,0.16),transparent_62%)] blur-2xl" />
            <div className="animate-rise [animation-delay:150ms]">
              <Shot
                photo={hero}
                fallback={<Art scene="kitchen-installation" />}
                alt="A finished kitchen"
                priority
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[4/3.4] rounded-[28px] border border-line shadow-[0_50px_90px_-60px_rgba(28,25,23,0.5)]"
              />
            </div>
            <div className="animate-rise absolute -bottom-10 -left-4 hidden w-[42%] [animation-delay:500ms] sm:block md:-left-10">
              <div className="animate-float overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_30px_60px_-30px_rgba(28,25,23,0.45)]">
                <Art scene="bathroom-vanities" />
              </div>
            </div>
            <div className="animate-rise absolute -right-3 -top-8 hidden w-[34%] [animation-delay:650ms] sm:block md:-right-8">
              <div className="animate-float overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_30px_60px_-30px_rgba(28,25,23,0.45)] [animation-delay:-3s]">
                <Art scene="floating-shelves" />
              </div>
            </div>
            <div className="animate-rise absolute -bottom-6 right-4 flex items-center gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-[0_20px_40px_-20px_rgba(28,25,23,0.35)] backdrop-blur [animation-delay:800ms] sm:right-6">
              <FlameMark className="h-7 w-7" />
              <div>
                <p className="text-[13.5px] font-medium">Install partner of {BUSINESS.partner}</p>
                <p className="text-[12px] text-ink-3">Custom cabinetry, set by our crew</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="scroll-mt-20 border-t border-line bg-white py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>What we do</Eyebrow>
              <h2 className="mt-3 max-w-2xl font-serif text-[42px] leading-[1.04] sm:text-[56px]">Eight things we do, and do properly.</h2>
            </div>
            <p className="max-w-xs text-[15px] leading-relaxed text-ink-2">From a single shelf to a full kitchen or bathroom. Pick one to see what's included.</p>
          </Reveal>

          <div className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s, i) => (
              <Reveal key={s.key} delay={(i % 4) * 0.07}>
                <Link href={`/services/${s.key}`} className="group block">
                  <Shot
                    photo={photoFor(photos, s.key)}
                    fallback={<Art scene={s.key as Scene} />}
                    alt={s.title}
                    hover
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/3] rounded-[20px] ring-1 ring-line transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-35px_rgba(28,25,23,0.45)]"
                  />
                  <div className="mt-4 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[17px] font-medium">{s.title}</h3>
                      <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-ink-2">{s.blurb}</p>
                    </div>
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-ink-3 transition-all duration-300 group-hover:border-ember group-hover:bg-ember group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Scroll story */}
      <section className="border-t border-line">
        <BuildUp />
      </section>

      {/* Inspiration */}
      <section id="ideas" className="scroll-mt-20 border-t border-line bg-bone py-24 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <Eyebrow>Inspiration</Eyebrow>
            <h2 className="mt-3 font-serif text-[42px] leading-[1.04] sm:text-[56px]">Not sure what you want yet?</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-2">Same kitchen, four finishes. Tap through to see how much the doors, hardware and counter change the feel of a room.</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-14">
            <StyleExplorer />
          </Reveal>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-20 border-t border-line bg-white py-24 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-start gap-14 px-5 sm:px-8 md:grid-cols-2">
          <Reveal className="md:sticky md:top-28">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-3 font-serif text-[42px] leading-[1.04] sm:text-[56px]">Simple, from the first call.</h2>
            <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink-2">No pressure and no surprises. You always know what happens next and what it costs.</p>
            <a href="#quote" className="group mt-8 inline-flex items-center gap-2 text-[15px] font-medium">
              Start with a free quote <ArrowRight className="h-4 w-4 text-ember transition-transform group-hover:translate-x-1" />
            </a>
            <div className="mt-14 hidden md:block">
              <QuotePreview />
            </div>
          </Reveal>
          <ol className="relative">
            <span className="absolute bottom-6 left-[19px] top-6 w-px bg-line" aria-hidden />
            {PROCESS.map((p, i) => (
              <li key={p.title} className="relative pb-12 last:pb-0">
                <Reveal delay={i * 0.08} className="flex gap-6">
                  <span className="relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-white font-serif text-[19px] text-ember">{i + 1}</span>
                  <div className="pt-1.5">
                    <h3 className="text-[19px] font-medium">{p.title}</h3>
                    <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-2">{p.body}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Standards */}
      <section className="border-t border-line py-20">
        <div className="mx-auto grid max-w-6xl gap-5 px-5 sm:px-8 md:grid-cols-3">
          {STANDARDS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.07} className="h-full">
              <div className="group h-full rounded-[22px] border border-line bg-white p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-40px_rgba(28,25,23,0.4)]">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-bone text-ember transition-colors duration-500 group-hover:bg-ember group-hover:text-white">
                  <s.icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="mt-6 text-[18px] font-medium">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Partner */}
      <section className="border-t border-line bg-bone py-24 sm:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 md:grid-cols-2">
          <Reveal className="relative aspect-[5/4] overflow-hidden rounded-[28px] border border-line bg-white">
            <Image src="/img/render-vanity.webp" alt="A SolidHauz custom vanity" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain p-10" />
          </Reveal>
          <Reveal>
            <Eyebrow>Our partner</Eyebrow>
            <h2 className="mt-3 font-serif text-[42px] leading-[1.04] sm:text-[52px]">The install crew for {BUSINESS.partner}.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
              {BUSINESS.partner} designs and builds custom cabinetry in San Diego. When their kitchens, vanities and closets are ready, we're the ones who set them, so the work in your home matches the care in the shop.
            </p>
            <a href={BUSINESS.partnerUrl} target="_blank" rel="noreferrer" className="group mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium">
              Visit {BUSINESS.partner} <ArrowUpRight className="h-4 w-4 text-ember transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* Gallery: only once there are photos to show. */}
      {gallery.length > 0 && (
        <section id="work" className="scroll-mt-20 border-t border-line bg-white py-24 sm:py-28">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <Eyebrow>Our work</Eyebrow>
                <h2 className="mt-3 max-w-xl font-serif text-[42px] leading-[1.04] sm:text-[56px]">Rooms that feel finished.</h2>
              </div>
              <Link href="/gallery" className="group inline-flex items-center gap-1.5 text-[15px] font-medium">See all photos <ArrowRight className="h-4 w-4 text-ember transition-transform group-hover:translate-x-1" /></Link>
            </Reveal>
            <div className="mt-12 grid auto-rows-[220px] gap-4 sm:auto-rows-[240px] sm:grid-cols-3">
              {gallery.map((g, i) => (
                <Reveal key={g.id} delay={i * 0.05} className={`group relative overflow-hidden rounded-[20px] bg-bone ${i === 0 && gallery.length >= 4 ? 'sm:col-span-2 sm:row-span-2' : ''}`}>
                  <Image src={g.url} alt={g.caption || 'A finished job'} fill sizes="(min-width: 640px) 40vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line py-24 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="mt-3 font-serif text-[42px] leading-[1.04] sm:text-[56px]">Good to know.</h2>
          </Reveal>
          <Reveal delay={0.06} className="border-t border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-medium transition-colors hover:text-ember [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line text-ink-3 transition-all duration-300 group-open:rotate-45 group-open:border-ember group-open:bg-ember group-open:text-white">+</span>
                </summary>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-2">{f.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Quote */}
      <section id="quote" className="scroll-mt-20 border-t border-line bg-bone py-24 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <Eyebrow>Free quote</Eyebrow>
            <h2 className="mt-3 font-serif text-[42px] leading-[1.04] sm:text-[56px]">Tell us about your project.</h2>
            <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink-2">A few details is all we need. We'll call you back, usually the same day, to set up a time to measure.</p>
            <ul className="mt-8 space-y-3 text-[15px]">
              {BUSINESS.phone && <li><a href={`tel:${BUSINESS.phone}`} className="hover:text-ember">{BUSINESS.phone}</a></li>}
              {BUSINESS.email && <li><a href={`mailto:${BUSINESS.email}`} className="hover:text-ember">{BUSINESS.email}</a></li>}
              <li className="text-ink-2">Serving {BUSINESS.area}</li>
            </ul>
            <div className="mt-10 hidden max-w-[300px] overflow-hidden rounded-[20px] border border-line bg-white md:block">
              <Art scene="closets-built-ins" />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <QuoteForm />
          </Reveal>
        </div>
      </section>

      {/* Closing band: the one place the fire comes up. */}
      <section className="relative overflow-hidden bg-coal py-20 text-white">
        <div className="animate-glow absolute -bottom-40 left-1/2 h-80 w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(234,88,12,0.5),transparent_70%)] blur-2xl" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <FlameMark className="h-10 w-10" />
            <p className="font-serif text-[34px] leading-tight sm:text-[44px]">Ready when you are.</p>
          </div>
          <a href="#quote" className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-medium text-ink transition-transform hover:-translate-y-0.5">
            Start your quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </section>
    </>
  );
}
