'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, Printer, XCircle } from 'lucide-react';

export default function QuoteDecision({ token, status, acceptedName, acceptedAt, expired }: {
  token: string; status: string; acceptedName: string | null; acceptedAt: string | null; expired: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [agree, setAgree] = useState(false);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function act(action: 'accept' | 'decline') {
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/q/${token}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, name, agree, reason }) });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'Something went wrong.');
      router.refresh();
    } catch (e: any) {
      setError(e.message);
    }
    setBusy(false);
  }

  const print = (
    <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[14px] text-ink-2 hover:text-ink">
      <Printer className="h-4 w-4" /> Print / save PDF
    </button>
  );

  if (status === 'accepted') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-emerald-200 bg-emerald-50 p-6">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-7 w-7 text-emerald-600" />
          <div>
            <p className="text-[16px] font-semibold">Accepted. Thank you{acceptedName ? `, ${acceptedName.split(' ')[0]}` : ''}!</p>
            <p className="text-[13.5px] text-ink-2">We'll be in touch shortly to confirm your install date{acceptedAt ? '' : ''}.</p>
          </div>
        </div>
        {print}
      </div>
    );
  }
  if (status === 'declined') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-line bg-white p-6">
        <div className="flex items-center gap-3">
          <XCircle className="h-7 w-7 text-ink-3" />
          <p className="text-[15px] text-ink-2">You declined this quote. Changed your mind or want a revision? Just reply to our email or give us a call.</p>
        </div>
      </div>
    );
  }
  if (expired) {
    return <div className="rounded-3xl border border-line bg-white p-6 text-[15px] text-ink-2">This quote has expired. Contact us and we'll send you an updated one.</div>;
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-6 sm:p-8">
      {!declining ? (
        <>
          <h2 className="text-[20px] font-semibold tracking-[-0.02em]">Ready to go ahead?</h2>
          <p className="mt-1 text-[14px] text-ink-2">Type your full name to accept this quote. We'll call to confirm your date.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="input" autoComplete="name" />
            <button disabled={busy} onClick={() => act('accept')} className="bg-fire inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium text-white shadow-[0_14px_34px_-12px_rgba(240,90,26,0.75)] disabled:opacity-70">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Accept quote
            </button>
          </div>
          <label className="mt-4 flex items-start gap-2.5 text-[13.5px] text-ink-2">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#f05a1a]" />
            I agree to the scope, price and terms above.
          </label>
          {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            {print}
            <button onClick={() => setDeclining(true)} className="text-[13.5px] text-ink-3 underline-offset-4 hover:text-ink hover:underline">Not right for you? Decline</button>
          </div>
        </>
      ) : (
        <>
          <h2 className="text-[18px] font-semibold">Decline this quote</h2>
          <p className="mt-1 text-[14px] text-ink-2">Optional: tell us why, so we can adjust it.</p>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} className="input mt-4 resize-none" placeholder="Price, timing, scope…" />
          {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}
          <div className="mt-4 flex gap-3">
            <button disabled={busy} onClick={() => act('decline')} className="rounded-full bg-ink px-5 py-2.5 text-[14px] text-white disabled:opacity-70">Decline quote</button>
            <button onClick={() => setDeclining(false)} className="rounded-full border border-line px-5 py-2.5 text-[14px]">Back</button>
          </div>
        </>
      )}
    </div>
  );
}
