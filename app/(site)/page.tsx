import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Clock, Hammer, MapPin, Phone, Ruler, ShieldCheck, Sparkles } from 'lucide-react';
import Embers from '@/components/site/Embers';
import EmberCard from '@/components/site/EmberCard';
import Elevation from '@/components/site/Elevation';
import QuoteForm from '@/components/site/QuoteForm';
import Reveal from '@/components/site/Reveal';
import { FlameMark } from '@/components/site/Flame';
import { SERVICE_ICONS } from '@/components/site/icons';
import { BUSINESS, SERVICES } from '@/lib/catalog';

const STEPS = [
  { n: '01', title: 'Tell us the job', body: 'Send the form or call. Share photos, plans or the cabinet order if you have one.' },
  { n: '02', title: 'Walkthrough & measure', body: 'We come out, check walls, floors, plumbing and access, and measure everything.' },
  { n: '03', title: 'Clear, fixed quote', body: 'A written, line-by-line quote you can accept online. No surprises later.' },
  { n: '04', title: 'Install & walkthrough', body: 'One crew, on time, clean site. We walk it with you before we call it done.' },
];

const STANDARDS = [
  { icon: Ruler, title: 'Level to the 1/32″', body: 'Laser-set layout and shims under every box, so doors and reveals line up the full length of the run.' },
  { icon: Hammer, title: 'Anchored, not hung', body: 'Uppers go into studs on a ledger. Shelves get real blocking. Nothing relies on drywall anchors.' },
  { icon: Sparkles, title: 'Clean every day', body: 'Floors protected, dust controlled, debris hauled. We leave the site ready for you to use.' },
  { icon: ShieldCheck, title: '1-year workmanship', body: 'If something we installed moves, sags or leaks, we come back and make it right.' },
];

const FAQ = [
  { q: 'Do you install cabinets bought somewhere else?', a: 'Yes. We install SolidHauz cabinetry and most other brands: frameless, face-frame, assembled or flat-pack. Tell us what you have and we will quote the install.' },
  { q: 'How fast can you start?', a: 'Measures usually happen within a week. Most kitchen and vanity installs are booked 1–3 weeks out; bathroom renovations depend on the scope and materials.' },
  { q: 'Do you handle plumbing and electrical?', a: 'We disconnect and reconnect fixtures for vanities, sinks and appliances as part of an install. New circuits and moved lines are quoted separately and done to code.' },
  { q: 'How does the quote work?', a: 'After the walkthrough you get a written, line-by-line quote by email or text. You can review it and accept it online, and a deposit holds your date.' },
  { q: 'What areas do you cover?', a: `${BUSINESS.area}. If you are just outside it, ask anyway.` },
];

export default function Home() {
  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="grain relative overflow-hidden pt-16">
        <div className="absolute inset-0 -z-10">
          <div className="animate-heat absolute -right-40 -top-40 h-[640px] w-[640px] rounded-full bg-[radial-gradient(circle,rgba(255,138,61,0.22),rgba(255,138,61,0.06)_45%,transparent_70%)]" />
          <div className="animate-heat absolute -left-52 bottom-[-260px] h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(240,90,26,0.14),transparent_65%)] [animation-delay:-4s]" />
        </div>
        <Embers className="absolute inset-0 h-full w-full" density={0.9} intensity={0.85} />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-24">
          <div>
            <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1.5 text-[12.5px] text-ink-2 backdrop-blur">
              <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ember-2 opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-ember" /></span>
              Booking installs across {BUSINESS.area}
            </div>
            <h1 className="animate-rise mt-6 text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] [animation-delay:80ms] sm:text-[64px] lg:text-[76px]">
              Installed right.
              <br />
              <span className="text-fire">The first time.</span>
            </h1>
            <p className="animate-rise mt-6 max-w-xl text-[17px] leading-relaxed text-ink-2 [animation-delay:160ms] sm:text-[18px]">
              Kitchens, cabinets, floating shelves, vanities and media walls, plus tile and full bathroom renovations. All done by one careful crew that shows up on time and cleans up after itself.
            </p>
            <div className="animate-rise mt-9 flex flex-wrap items-center gap-3 [animation-delay:240ms]">
              <Link href="#quote" className="bg-fire group inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white shadow-[0_16px_40px_-14px_rgba(240,90,26,0.8)] transition-transform hover:-translate-y-0.5">
                Get a free quote <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              {BUSINESS.phone ? (
                <a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-[15px] font-medium text-ink transition-colors hover:border-ink/30">
                  <Phone className="h-4 w-4" /> {BUSINESS.phone}
                </a>
              ) : (
                <Link href="#services" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-6 py-3.5 text-[15px] font-medium text-ink transition-colors hover:border-ink/30">
                  See services
                </Link>
              )}
            </div>
            <ul className="animate-rise mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] text-ink-2 [animation-delay:320ms]">
              {['Licensed & insured', 'Written fixed quotes', '1-year workmanship guarantee', 'SolidHauz install partner'].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5"><Check className="h-4 w-4 text-ember" /> {t}</li>
              ))}
            </ul>
          </div>

          <div className="animate-rise relative [animation-delay:200ms]">
            <div className="absolute -inset-6 -z-10 rounded-[40px] bg-gradient-to-br from-ember-2/20 via-flame/10 to-transparent blur-2xl" />
            <div className="rounded-[28px] border border-line bg-white/80 p-4 shadow-[0_40px_100px_-50px_rgba(60,30,10,0.45)] backdrop-blur sm:p-6">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[11.5px] uppercase tracking-[0.14em] text-ink-3">Elevation · Kitchen wall A</span>
                <span className="font-mono text-[11.5px] text-ink-3">1:24</span>
              </div>
              <Elevation />
            </div>
          </div>
        </div>
      </section>

      {/* ── Marquee ──────────────────────────────────────────── */}
      <div className="border-y border-line bg-white/60 py-4">
        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <div className="animate-marquee flex w-max gap-10 whitespace-nowrap">
            {[...SERVICES, ...SERVICES].map((s, i) => (
              <span key={i} className="inline-flex items-center gap-3 text-[15px] font-medium text-ink-2">
                <FlameMark className="h-4 w-4" /> {s.title}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* ── Services ─────────────────────────────────────────── */}
      <section id="services" className="scroll-mt-20 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-ember">What we do</p>
              <h2 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[52px]">Installs and bathrooms, start to finish.</h2>
            </div>
            <p className="max-w-sm text-[15.5px] leading-relaxed text-ink-2">From a single floating shelf to a full kitchen or bathroom, every job is measured, set and finished with the same care.</p>
          </Reveal>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICES.map((s, i) => {
              const Icon = SERVICE_ICONS[s.key];
              return (
                <Reveal key={s.key} delay={(i % 4) * 0.06}>
                  <Link href={`/services/${s.key}`} className="block h-full">
                    <EmberCard className="group flex h-full flex-col rounded-3xl border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ember-2/40 hover:shadow-[0_30px_60px_-36px_rgba(240,90,26,0.55)]">
                      <div className="flex items-start justify-between">
                        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-bone text-ink transition-colors duration-300 group-hover:bg-ember group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </span>
                        <ArrowUpRight className="h-5 w-5 text-ink-3 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember" />
                      </div>
                      <h3 className="mt-6 text-[18px] font-semibold tracking-[-0.015em]">{s.title}</h3>
                      <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{s.blurb}</p>
                      <span className="mt-auto pt-5 text-[12px] font-medium uppercase tracking-[0.12em] text-ink-3">{s.group === 'bath' ? 'Bathroom' : 'Installation'}</span>
                    </EmberCard>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Process ──────────────────────────────────────────── */}
      <section id="process" className="scroll-mt-20 border-t border-line bg-bone/50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="max-w-2xl">
            <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-ember">How it works</p>
            <h2 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[52px]">Four steps. No guesswork.</h2>
          </Reveal>
          <div className="relative mt-16 grid gap-10 md:grid-cols-4 md:gap-6">
            <div className="absolute left-0 right-0 top-[22px] hidden h-px bg-gradient-to-r from-ember/0 via-ember/50 to-ember/0 md:block" />
            {STEPS.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.1}>
                <div className="relative">
                  <span className="relative z-10 grid h-11 w-11 place-items-center rounded-full border border-line bg-paper font-mono text-[13px] text-ink">{s.n}</span>
                  <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.015em]">{s.title}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── Standards ────────────────────────────────────────── */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-ember">The details</p>
            <h2 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[48px]">The part you don't see is the part we sweat.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
              Good cabinets can still look bad if they're installed badly. The difference shows up in the reveals, the scribes and the backing, and in how the job holds up after five years of daily use.
            </p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {STANDARDS.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.07}>
                <EmberCard className="h-full rounded-3xl border border-line bg-white p-6">
                  <s.icon className="h-6 w-6 text-ember" />
                  <h3 className="mt-5 text-[17px] font-semibold tracking-[-0.01em]">{s.title}</h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{s.body}</p>
                </EmberCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── SolidHauz partner ────────────────────────────────── */}
      <section id="partner" className="scroll-mt-20 px-3 sm:px-6">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-coal px-6 py-20 text-white sm:px-14 sm:py-24">
          <Embers className="absolute inset-0 h-full w-full" density={1.3} intensity={1} />
          <div className="absolute -bottom-40 left-1/2 h-[420px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(240,90,26,0.45),transparent_65%)] blur-2xl" />
          <div className="relative grid items-center gap-12 lg:grid-cols-[1.2fr_1fr]">
            <Reveal>
              <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-flame">Official install partner</p>
              <h2 className="mt-3 text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[50px]">
                The crew behind <span className="text-fire">SolidHauz</span> kitchens.
              </h2>
              <p className="mt-5 max-w-xl text-[16px] leading-relaxed text-white/70">
                SolidHauz builds premium European frameless cabinetry on CNC in Escondido. We install it. Because we work from the same plans and part labels as the shop, every box lands where the designer drew it.
              </p>
              <a href={BUSINESS.partnerUrl} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-[14.5px] text-white transition-colors hover:bg-white/10">
                Visit SolidHauz <ArrowUpRight className="h-4 w-4" />
              </a>
            </Reveal>
            <Reveal delay={0.1}>
              <ul className="grid gap-3">
                {['Plans and part labels shared with the shop', 'Scan-to-install tracking on every cabinet', 'Design, build and install in one handoff', 'Ordering SolidHauz cabinets? Ask for us by name.'].map((t) => (
                  <li key={t} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-[15px] text-white/85 backdrop-blur">
                    <span className="bg-fire mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full"><Check className="h-3 w-3 text-white" /></span>
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ── Area + FAQ ───────────────────────────────────────── */}
      <section id="faq" className="scroll-mt-20 py-24 sm:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-ember">Good to know</p>
            <h2 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[48px]">Questions, answered.</h2>
            <div className="mt-8 space-y-3 text-[14.5px] text-ink-2">
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-ember" /> {BUSINESS.area}</p>
              <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-ember" /> Mon–Sat · replies within one business day</p>
            </div>
          </Reveal>
          <div className="divide-y divide-line rounded-3xl border border-line bg-white">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium">
                  {f.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line text-ink-2 transition-transform duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 pr-10 text-[14.5px] leading-relaxed text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Quote ────────────────────────────────────────────── */}
      <section id="quote" className="relative scroll-mt-16 overflow-hidden border-t border-line bg-bone/50 py-24 sm:py-32">
        <Embers className="absolute inset-x-0 bottom-0 h-2/3 w-full" density={0.5} intensity={0.7} />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <p className="text-[13px] font-medium uppercase tracking-[0.16em] text-ember">Free quote</p>
            <h2 className="mt-3 text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[52px]">Let's get it on the wall.</h2>
            <p className="mt-5 max-w-md text-[16px] leading-relaxed text-ink-2">
              Tell us a little about the job. We'll call to talk it through, set up a walkthrough, and send a written quote you can accept online.
            </p>
            {BUSINESS.phone && (
              <a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="mt-8 inline-flex items-center gap-3 text-[18px] font-medium">
                <span className="bg-fire grid h-11 w-11 place-items-center rounded-full text-white"><Phone className="h-5 w-5" /></span>
                {BUSINESS.phone}
              </a>
            )}
          </Reveal>
          <Reveal delay={0.1}>
            <QuoteForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
