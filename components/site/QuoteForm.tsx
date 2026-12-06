'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { SERVICES } from '@/lib/catalog';

const TIMELINES = ['As soon as possible', 'Within a month', '1–3 months', 'Just planning'];

export default function QuoteForm({ defaultService = '' }: { defaultService?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const [service, setService] = useState(defaultService);
  const [timeline, setTimeline] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setState('sending');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, service, timeline }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Could not send your request.');
      setState('done');
    } catch (err: any) {
      setError(err.message);
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-line bg-white p-10 text-center">
        <div className="bg-fire grid h-14 w-14 place-items-center rounded-full text-white shadow-[0_12px_30px_-10px_rgba(240,90,26,0.7)]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h3 className="mt-5 text-[22px] font-semibold tracking-[-0.02em]">Got it. Thank you.</h3>
        <p className="mt-2 max-w-sm text-[15px] text-ink-2">We'll reach out within one business day to talk through the job and set a time to measure.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-line bg-white p-6 shadow-[0_30px_80px_-40px_rgba(60,30,10,0.25)] sm:p-8">
      <p className="text-[13px] font-medium text-ink-2">What do you need installed?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {SERVICES.map((s) => (
          <button
            type="button"
            key={s.key}
            onClick={() => setService((cur) => (cur === s.key ? '' : s.key))}
            className={`rounded-full border px-3.5 py-1.5 text-[13.5px] transition-all ${service === s.key ? 'border-transparent bg-ink text-white' : 'border-line bg-paper text-ink-2 hover:border-ember-2/60 hover:text-ink'}`}
          >
            {s.short}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <input name="name" required placeholder="Your name" className="input" autoComplete="name" />
        <input name="phone" placeholder="Phone" className="input" type="tel" autoComplete="tel" />
        <input name="email" placeholder="Email" className="input" type="email" autoComplete="email" />
        <input name="zip" placeholder="ZIP code" className="input" inputMode="numeric" autoComplete="postal-code" />
      </div>
      <textarea name="message" rows={4} placeholder="Tell us about the project: room, size, materials, anything already bought…" className="input mt-3 resize-none" />
      {/* Honeypot */}
      <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <p className="mt-5 text-[13px] font-medium text-ink-2">When are you hoping to start?</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {TIMELINES.map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setTimeline((cur) => (cur === t ? '' : t))}
            className={`rounded-full border px-3.5 py-1.5 text-[13.5px] transition-all ${timeline === t ? 'border-transparent bg-ink text-white' : 'border-line bg-paper text-ink-2 hover:text-ink'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}

      <button
        disabled={state === 'sending'}
        className="bg-fire group mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white shadow-[0_14px_34px_-12px_rgba(240,90,26,0.75)] transition-transform hover:-translate-y-0.5 disabled:opacity-70"
      >
        {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        Request my free quote
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>
      <p className="mt-3 text-center text-[12.5px] text-ink-3">No obligation. We reply within one business day.</p>
    </form>
  );
}
