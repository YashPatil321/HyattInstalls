'use client';

import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/site/Flame';
import Embers from '@/components/site/Embers';

export default function Login() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
    const body = await res.json().catch(() => ({}));
    if (res.ok) window.location.href = '/dashboard';
    else { setError(body.error || 'Could not sign in.'); setBusy(false); }
  }

  return (
    <div className="relative grid min-h-screen place-items-center overflow-hidden px-4">
      <div className="absolute bottom-[-30%] left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(255,138,61,0.25),transparent_65%)]" />
      <Embers className="absolute inset-0 h-full w-full" density={0.7} />
      <form onSubmit={submit} className="relative w-full max-w-sm rounded-3xl border border-line bg-white/90 p-8 shadow-[0_40px_100px_-50px_rgba(60,30,10,0.5)] backdrop-blur">
        <Logo />
        <h1 className="mt-6 text-[22px] font-semibold tracking-[-0.02em]">Welcome back</h1>
        <p className="mt-1 text-[14px] text-ink-2">Sign in to your leads and quotes.</p>
        <input type="password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="input mt-6" autoComplete="current-password" />
        {error && <p className="mt-3 text-[13.5px] text-red-600">{error}</p>}
        <button disabled={busy || !password} className="bg-fire mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-[15px] font-medium text-white disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
        </button>
      </form>
    </div>
  );
}
