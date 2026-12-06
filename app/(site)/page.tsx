import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Phone, Ruler, ShieldCheck, Sparkles } from 'lucide-react';
import BuildUp from '@/components/site/BuildUp';
import QuoteForm from '@/components/site/QuoteForm';
import Reveal from '@/components/site/Reveal';
import { FlameMark } from '@/components/site/Flame';
import Shot from '@/components/site/Shot';
import { BUSINESS, SERVICES } from '@/lib/catalog';
import { listPhotosSafe, photoFor } from '@/lib/gallery';

export const revalidate = 60;

const FEATURED = [
  { title: 'Kitchens', body: 'Full installs, from bare walls to the final door adjustment.', render: '/img/render-kitchen.webp', services: ['kitchen-installation'], href: '/services/kitchen-installation' },
  { title: 'Bathrooms', body: 'Vanities, tile and full renovations, waterproofed properly.', render: '/img/render-vanity.webp', services: ['bathroom-renovation', 'bathroom-vanities', 'tile'], href: '/services/bathroom-renovation' },
  { title: 'Cabinets & built-ins', body: 'Laundry, garage, closets, shelving and media walls.', render: '/img/render-closet.webp', services: ['cabinet-installation', 'closets-built-ins', 'entertainment-centers', 'floating-shelves'], href: '/services/cabinet-installation' },
];

const PROCESS = [
  { title: 'A quick call', body: 'Tell us about the room and what you have in mind. We reply the same day, usually within a few hours.' },
  { title: 'We come measure', body: 'A free visit to look at the space, check walls and floors, and talk through options in person.' },
  { title: 'A clear written quote', body: 'Line by line, with nothing hidden. You can review and accept it online whenever you are ready.' },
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

export default async function Home() {
  const photos = await listPhotosSafe();
  const hero = photos.find((p) => p.featured) ?? null;
  const gallery = [...photos.filter((p) => p.featured && p !== hero), ...photos.filter((p) => !p.featured)].slice(0, 6);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 md:grid-cols-[1fr_1.05fr] md:pb-28 md:pt-20">
          <div>
            <p className="animate-rise mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-[12.5px] text-ink-2 md:mt-0">
              <span className="h-1.5 w-1.5 rounded-full bg-ember" /> Installing across {BUSINESS.area.split(' &')[0]}
            </p>
            <h1 className="animate-rise mt-6 font-serif text-[52px] leading-[0.98] tracking-[-0.015em] [animation-delay:60ms] sm:text-[72px]">
              Your kitchen, <em className="text-ember">installed</em> with care.
            </h1>
            <p className="animate-rise mt-6 max-w-md text-[17px] leading-relaxed text-ink-2 [animation-delay:120ms]">
              We install kitchens, cabinets, vanities, tile and built-ins carefully, cleanly and on schedule. One small crew, from the first measure to the last hinge.
            </p>
            <div className="animate-rise mt-9 flex flex-wrap items-center gap-3 [animation-delay:180ms]">
              <a href="#quote" className="bg-fire group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white transition-colors">
                Get a free quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              {BUSINESS.phone ? (
                <a href={`tel:${BUSINESS.phone}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-[15px] hover:border-ink/25">
                  <Phone className="h-4 w-4" /> {BUSINESS.phone}
                </a>
              ) : (
                <a href="#services" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-[15px] hover:border-ink/25">See what we do</a>
              )}
            </div>
            <ul className="animate-rise mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-ink-2 [animation-delay:240ms]">
              {['Free in-home measure', 'Written, itemized quotes', '1-year workmanship guarantee'].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-ember" /> {t}</li>
              ))}
            </ul>
          </div>

          <div className="animate-rise relative [animation-delay:120ms]">
            <div className="animate-glow absolute -inset-6 -z-10 rounded-[40px] bg-[radial-gradient(ellipse_at_60%_70%,rgba(234,88,12,0.18),transparent_65%)] blur-2xl" />
            <Shot photo={hero} render="/img/render-kitchen.webp" alt="A finished kitchen run" priority pad="p-6 sm:p-10" sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[4/5] rounded-[28px] sm:aspect-[5/5.4]" />
            <div className="absolute -bottom-5 left-5 flex items-center gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-[0_20px_40px_-20px_rgba(28,25,23,0.35)] backdrop-blur md:-left-6">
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
      <section id="services" className="scroll-mt-20 border-t border-line bg-white py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="text-[13px] font-medium text-ember">What we do</p>
            <h2 className="mt-3 max-w-2xl font-serif text-[40px] leading-[1.05] sm:text-[52px]">Installation done the way you'd do it yourself, if you had the time.</h2>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {FEATURED.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.08}>
                <Link href={f.href} className="group block">
                  <Shot
                    photo={f.services.map((k) => photoFor(photos, k)).find(Boolean)}
                    render={f.render}
                    alt={f.title}
                    hover
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="aspect-[4/5] rounded-[22px]"
                  />
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-[19px] font-medium">{f.title}</h3>
                      <p className="mt-1 text-[14.5px] leading-relaxed text-ink-2">{f.body}</p>
                    </div>
                    <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-ink-3 transition-colors group-hover:text-ember" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-16 grid border-t border-line sm:grid-cols-2 sm:gap-x-12">
            {SERVICES.map((s) => (
              <Link key={s.key} href={`/services/${s.key}`} className="group flex items-center justify-between gap-6 border-b border-line py-5">
                <div className="min-w-0">
                  <p className="text-[16px] font-medium">{s.title}</p>
                  <p className="mt-0.5 truncate text-[14px] text-ink-3">{s.blurb}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-ink-3 transition-all group-hover:translate-x-0.5 group-hover:text-ember" />
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Scroll story */}
      <section className="border-t border-line">
        <BuildUp />
      </section>

      {/* Process */}
      <section id="process" className="scroll-mt-20 border-t border-line bg-white py-24">
        <div className="mx-auto grid max-w-6xl items-start gap-14 px-5 sm:px-8 md:grid-cols-2">
          <Reveal className="md:sticky md:top-28">
            <p className="text-[13px] font-medium text-ember">How it works</p>
            <h2 className="mt-3 font-serif text-[40px] leading-[1.05] sm:text-[52px]">Simple, from the first call.</h2>
            <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink-2">No pressure and no surprises. You always know what happens next and what it costs.</p>
          </Reveal>
          <ol className="md:pt-24">
            {PROCESS.map((p, i) => (
              <li key={p.title} className="border-b border-line py-8 first:pt-0 last:border-0">
                <Reveal delay={i * 0.06} className="flex gap-5">
                  <span className="font-serif text-[34px] leading-none text-ember">0{i + 1}</span>
                  <div>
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
        <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 md:grid-cols-3">
          {STANDARDS.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <s.icon className="h-6 w-6 text-ember" strokeWidth={1.6} />
              <h3 className="mt-5 text-[18px] font-medium">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Partner */}
      <section className="border-t border-line bg-bone py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 md:grid-cols-2">
          <Reveal className="relative aspect-[5/4] overflow-hidden rounded-[28px] bg-white">
            <Image src="/img/render-vanity.webp" alt="A SolidHauz custom vanity" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-contain p-10" />
          </Reveal>
          <Reveal>
            <p className="text-[13px] font-medium text-ember">Our partner</p>
            <h2 className="mt-3 font-serif text-[40px] leading-[1.05] sm:text-[50px]">The install crew for {BUSINESS.partner}.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
              {BUSINESS.partner} designs and builds custom cabinetry in San Diego. When their kitchens, vanities and closets are ready, we're the ones who set them, so the work in your home matches the care in the shop.
            </p>
            <a href={BUSINESS.partnerUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-1.5 text-[15px] font-medium underline decoration-sand underline-offset-4 hover:decoration-ember">
              Visit {BUSINESS.partner} <ArrowUpRight className="h-4 w-4" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* Gallery: only once there are photos to show. */}
      {gallery.length > 0 && (
        <section id="work" className="scroll-mt-20 border-t border-line bg-white py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="text-[13px] font-medium text-ember">Our work</p>
                <h2 className="mt-3 max-w-xl font-serif text-[40px] leading-[1.05] sm:text-[52px]">Rooms that feel finished.</h2>
              </div>
              <Link href="/gallery" className="inline-flex items-center gap-1.5 text-[15px] font-medium hover:text-ember">See all photos <ArrowRight className="h-4 w-4" /></Link>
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
      <section id="faq" className="scroll-mt-20 border-t border-line py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="text-[13px] font-medium text-ember">Questions</p>
            <h2 className="mt-3 font-serif text-[40px] leading-[1.05] sm:text-[52px]">Good to know.</h2>
          </Reveal>
          <div className="border-t border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px] font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-ink-3 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Quote */}
      <section id="quote" className="scroll-mt-20 border-t border-line bg-bone py-24">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 md:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="text-[13px] font-medium text-ember">Free quote</p>
            <h2 className="mt-3 font-serif text-[40px] leading-[1.05] sm:text-[52px]">Tell us about your project.</h2>
            <p className="mt-5 max-w-sm text-[16px] leading-relaxed text-ink-2">A few details is all we need. We'll call you back, usually the same day, to set up a time to measure.</p>
            <ul className="mt-8 space-y-3 text-[15px]">
              {BUSINESS.phone && <li><a href={`tel:${BUSINESS.phone}`} className="hover:text-ember">{BUSINESS.phone}</a></li>}
              {BUSINESS.email && <li><a href={`mailto:${BUSINESS.email}`} className="hover:text-ember">{BUSINESS.email}</a></li>}
              <li className="text-ink-2">Serving {BUSINESS.area}</li>
            </ul>
          </Reveal>
          <Reveal delay={0.08}>
            <QuoteForm />
          </Reveal>
        </div>
      </section>

      {/* Closing band: the one place the fire comes up. */}
      <section className="relative overflow-hidden bg-coal py-16 text-white">
        <div className="animate-glow absolute -bottom-40 left-1/2 h-80 w-[720px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(234,88,12,0.45),transparent_70%)] blur-2xl" />
        <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <FlameMark className="h-9 w-9" />
            <p className="font-serif text-[30px] leading-tight sm:text-[36px]">Ready when you are.</p>
          </div>
          <a href="#quote" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-medium text-ink hover:bg-paper">
            Start your quote <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </>
  );
}
