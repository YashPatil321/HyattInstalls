'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, Loader2, RefreshCw, ShieldCheck } from 'lucide-react';
import { SERVICES } from '@/lib/catalog';

const TIMELINES = ['As soon as possible', 'Within a month', '1–3 months', 'Just planning'];

type Challenge = { mode: 'math'; question: string; token: string } | { mode: 'turnstile'; siteKey: string };

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void };
  }
}

/** Load Cloudflare Turnstile once, only when the site is set up for it. */
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    el.async = true;
    el.onload = () => resolve();
    el.onerror = () => reject(new Error('Could not load the security check.'));
    document.head.appendChild(el);
  });
}

export default function QuoteForm({ defaultService = '' }: { defaultService?: string }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const [service, setService] = useState(defaultService);
  const [timeline, setTimeline] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [answer, setAnswer] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    setAnswer('');
    setTurnstileToken('');
    if (widgetId.current && window.turnstile) {
      window.turnstile.reset(widgetId.current);
      return;
    }
    const res = await fetch('/api/captcha', { cache: 'no-store' }).catch(() => null);
    if (res?.ok) setChallenge(await res.json());
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    if (challenge?.mode !== 'turnstile' || !widget.current || widgetId.current) return;
    loadTurnstile()
      .then(() => {
        if (!widget.current || !window.turnstile) return;
        widgetId.current = window.turnstile.render(widget.current, {
          sitekey: challenge.siteKey,
          theme: 'light',
          callback: (t: string) => setTurnstileToken(t),
          'expired-callback': () => setTurnstileToken(''),
        });
      })
      .catch((e) => setError(e.message));
  }, [challenge]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setState('sending');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          service,
          timeline,
          captcha: challenge?.mode === 'math' ? { token: challenge.token, answer } : { turnstile: turnstileToken },
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (body.captcha) refresh();
        throw new Error(body.error || 'Could not send your request.');
      }
      setState('done');
    } catch (err: any) {
      setError(err.message);
      setState('idle');
    }
  }

  if (state === 'done') {
    return (
      <div className="rounded-[24px] border border-line bg-white p-10 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-ember text-white"><Check className="h-6 w-6" /></div>
        <h3 className="mt-5 font-serif text-[30px] leading-tight">Thank you, we've got it.</h3>
        <p className="mx-auto mt-2 max-w-sm text-[15px] text-ink-2">We'll call you within one business day to talk through the job and find a time to come measure.</p>
      </div>
    );
  }

  const chip = (active: boolean) =>
    `rounded-full border px-3.5 py-1.5 text-[13.5px] transition-colors ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-2 hover:border-ink/30 hover:text-ink'}`;

  return (
    <form onSubmit={submit} className="rounded-[24px] border border-line bg-white p-6 sm:p-8">
      <fieldset>
        <legend className="text-[14px] font-medium">What can we help with?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {SERVICES.map((s) => (
            <button type="button" key={s.key} onClick={() => setService((c) => (c === s.key ? '' : s.key))} className={chip(service === s.key)}>
              {s.short}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-[13px] text-ink-2">Name</span><input name="name" required className="input" autoComplete="name" /></label>
        <label className="block"><span className="mb-1.5 block text-[13px] text-ink-2">Phone</span><input name="phone" className="input" type="tel" autoComplete="tel" /></label>
        <label className="block"><span className="mb-1.5 block text-[13px] text-ink-2">Email</span><input name="email" className="input" type="email" autoComplete="email" /></label>
        <label className="block"><span className="mb-1.5 block text-[13px] text-ink-2">ZIP code</span><input name="zip" className="input" inputMode="numeric" autoComplete="postal-code" /></label>
      </div>
      <label className="mt-3 block">
        <span className="mb-1.5 block text-[13px] text-ink-2">About the project</span>
        <textarea name="message" rows={4} placeholder="Which room, roughly how big, and anything you've already bought." className="input resize-none" />
      </label>
      <input name="company_website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <fieldset className="mt-5">
        <legend className="text-[14px] font-medium">When would you like to start?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {TIMELINES.map((t) => (
            <button type="button" key={t} onClick={() => setTimeline((c) => (c === t ? '' : t))} className={chip(timeline === t)}>{t}</button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-paper px-4 py-3">
        <ShieldCheck className="h-5 w-5 shrink-0 text-ember" strokeWidth={1.7} />
        {challenge?.mode === 'turnstile' ? (
          <div ref={widget} className="min-h-[65px]" />
        ) : (
          <>
            <label htmlFor="captcha" className="text-[14px] text-ink-2">
              Quick check: what is <span className="font-medium text-ink">{challenge ? challenge.question : '…'}</span>?
            </label>
            <input
              id="captcha"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.replace(/[^\d]/g, '').slice(0, 3))}
              inputMode="numeric"
              autoComplete="off"
              required
              style={{ width: 84 }}
              className="input py-2 text-center"
            />
            <button type="button" onClick={refresh} className="rounded-full p-1.5 text-ink-3 hover:bg-bone hover:text-ink" title="New question" aria-label="New question">
              <RefreshCw className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}

      <button disabled={state === 'sending' || !challenge || (challenge.mode === 'turnstile' && !turnstileToken)} className="bg-fire group mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-medium text-white transition-colors disabled:opacity-70">
        {state === 'sending' && <Loader2 className="h-4 w-4 animate-spin" />}
        Send my request
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </button>
      <p className="mt-3 text-center text-[12.5px] text-ink-3">Free, no obligation. We usually reply the same day.</p>
    </form>
  );
}
