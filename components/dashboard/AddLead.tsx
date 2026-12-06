'use client';

import { useState, type FormEvent } from 'react';
import { Loader2, X } from 'lucide-react';
import { SERVICES } from '@/lib/catalog';
import { Button, Field } from './ui';

export default function AddLead({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch('/api/dashboard/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const body = await res.json().catch(() => ({}));
    if (res.ok) onCreated(body.lead.id);
    else { setError(body.error || 'Could not add the lead.'); setBusy(false); }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 p-4 backdrop-blur-sm" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl border border-line bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold">Add a lead</h2>
          <button type="button" onClick={onClose} className="rounded-full p-1.5 text-ink-3 hover:bg-bone"><X className="h-4 w-4" /></button>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <Field label="Name" className="sm:col-span-2"><input name="name" required className="input" autoFocus /></Field>
          <Field label="Phone"><input name="phone" className="input" type="tel" /></Field>
          <Field label="Email"><input name="email" className="input" type="email" /></Field>
          <Field label="Address"><input name="address" className="input" /></Field>
          <Field label="ZIP"><input name="zip" className="input" /></Field>
          <Field label="Service" className="sm:col-span-2">
            <select name="service" className="input" defaultValue="">
              <option value="">General</option>
              {SERVICES.map((s) => <option key={s.key} value={s.key}>{s.title}</option>)}
            </select>
          </Field>
          <Field label="Notes" className="sm:col-span-2"><textarea name="message" rows={3} className="input resize-none" /></Field>
        </div>
        {error && <p className="mt-3 text-[13.5px] text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" onClick={onClose}>Cancel</Button>
          <Button variant="fire" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Add lead</Button>
        </div>
      </form>
    </div>
  );
}
