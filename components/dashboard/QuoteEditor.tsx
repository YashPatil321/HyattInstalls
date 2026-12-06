'use client';

import { useMemo, useState } from 'react';
import { GripVertical, Loader2, Plus, Send, Trash2, X } from 'lucide-react';
import { DEFAULT_TERMS, money, quoteTotals, serviceLabel, type Lead, type Quote } from '@/lib/catalog';
import { Button, Field } from './ui';

interface Line { description: string; qty: string; unit: string }

/** Starting lines per service; prices are left for the installer to fill in. */
const PRESETS: Record<string, string[]> = {
  'kitchen-installation': ['Demo & haul-away of existing kitchen', 'Install base cabinets (per box)', 'Install wall cabinets (per box)', 'Install tall / pantry cabinets (per box)', 'Panels, fillers & toe kick', 'Crown molding (per linear ft)', 'Hardware install (per piece)'],
  'cabinet-installation': ['Assemble flat-pack cabinets (per box)', 'Install cabinets (per box)', 'Fillers & scribe', 'Hardware install (per piece)'],
  'floating-shelves': ['Floating shelf install incl. concealed brackets (each)', 'Add blocking in wall', 'Patch & touch-up'],
  'bathroom-vanities': ['Remove & dispose old vanity', 'Install vanity', 'Set top & undermount sink', 'Faucet & drain hookup', 'Mirror / medicine cabinet mount'],
  'entertainment-centers': ['Install media wall cabinetry', 'TV mount (customer-supplied mount)', 'In-wall cable routing kit', 'Shelving & panels'],
  tile: ['Surface prep & leveling (sq ft)', 'Waterproofing membrane (sq ft)', 'Tile install (sq ft)', 'Grout & seal', 'Trim / edge profile (linear ft)'],
  'bathroom-renovation': ['Demolition & haul-away', 'Plumbing rough-in', 'Waterproofing & shower pan', 'Wall & floor tile (sq ft)', 'Vanity, toilet & fixtures install', 'Glass enclosure', 'Paint & trim'],
  'closets-built-ins': ['Closet system install', 'Built-in cabinetry install (per box)', 'Trim & scribe', 'Hardware & accessories'],
};

const fromQuote = (q: Quote): Line[] => q.items.map((i) => ({ description: i.description, qty: String(i.qty), unit: (i.unit_cents / 100).toFixed(2) }));
const dateInput = (iso: string | null) => (iso ? iso.slice(0, 10) : '');
const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

export default function QuoteEditor({ lead, quote, onClose, onSaved }: {
  lead: Lead; quote: Quote | null; onClose: () => void; onSaved: (q: Quote, send: boolean) => void;
}) {
  const preset = PRESETS[lead.service ?? ''] ?? [];
  const [title, setTitle] = useState(quote?.title ?? (lead.service ? serviceLabel(lead.service) : 'Installation'));
  const [lines, setLines] = useState<Line[]>(quote ? fromQuote(quote) : preset.length ? preset.slice(0, 3).map((d) => ({ description: d, qty: '1', unit: '' })) : [{ description: '', qty: '1', unit: '' }]);
  const [taxPct, setTaxPct] = useState(quote ? String(quote.tax_bps / 100) : '0');
  const [deposit, setDeposit] = useState(quote ? String(quote.deposit_pct) : '30');
  const [validUntil, setValidUntil] = useState(quote ? dateInput(quote.valid_until) : inDays(30));
  const [notes, setNotes] = useState(quote?.notes ?? '');
  const [terms, setTerms] = useState(quote?.terms ?? DEFAULT_TERMS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const items = useMemo(
    () => lines.filter((l) => l.description.trim() || Number(l.unit)).map((l) => ({ description: l.description, qty: Number(l.qty) || 0, unit_cents: Math.round((Number(l.unit.replace(/[$,]/g, '')) || 0) * 100) })),
    [lines],
  );
  const totals = quoteTotals({ items, tax_bps: Math.round((Number(taxPct) || 0) * 100), deposit_pct: Number(deposit) || 0 });
  const unused = preset.filter((p) => !lines.some((l) => l.description === p));

  const set = (i: number, k: keyof Line, v: string) => setLines((ls) => ls.map((l, n) => (n === i ? { ...l, [k]: v } : l)));

  async function save(send: boolean) {
    setBusy(true);
    setError('');
    const body = { title, items: lines.map((l) => ({ description: l.description, qty: l.qty, unit: l.unit })), tax_pct: taxPct, deposit_pct: deposit, valid_until: validUntil || null, notes, terms };
    const res = await fetch(quote ? `/api/dashboard/quotes/${quote.id}` : `/api/dashboard/leads/${lead.id}/quotes`, {
      method: quote ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) { setError(out.error || 'Could not save the quote.'); setBusy(false); return; }
    onSaved(out.quote, send);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/35 p-3 backdrop-blur-sm sm:p-8" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl rounded-3xl border border-line bg-white shadow-2xl">
        <div className="h-1.5 rounded-t-3xl bg-fire" />
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <div>
            <h2 className="text-[18px] font-semibold">{quote ? `Edit ${quote.number}` : 'New quote'}</h2>
            <p className="text-[13px] text-ink-3">for {lead.name}</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-ink-3 hover:bg-bone"><X className="h-5 w-5" /></button>
        </div>

        <div className="space-y-5 px-6 py-5">
          <Field label="Project title"><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" /></Field>

          <div>
            <div className="hidden grid-cols-[20px_1fr_72px_110px_100px_32px] gap-2 px-1 pb-1.5 text-[11.5px] font-medium uppercase tracking-[0.1em] text-ink-3 sm:grid">
              <span /><span>Description</span><span className="text-right">Qty</span><span className="text-right">Unit price</span><span className="text-right">Amount</span><span />
            </div>
            <div className="space-y-2">
              {lines.map((l, i) => {
                const amount = Math.round((Number(l.qty) || 0) * (Number(l.unit.replace(/[$,]/g, '')) || 0) * 100);
                return (
                  <div key={i} className="grid grid-cols-[1fr_64px_96px_28px] items-center gap-2 rounded-xl sm:grid-cols-[20px_1fr_72px_110px_100px_32px]">
                    <GripVertical className="hidden h-4 w-4 text-ink-3/50 sm:block" />
                    <input value={l.description} onChange={(e) => set(i, 'description', e.target.value)} placeholder="Description" className="input col-span-4 !py-2 text-[14px] sm:col-span-1" />
                    <input value={l.qty} onChange={(e) => set(i, 'qty', e.target.value)} inputMode="decimal" className="input !py-2 text-right text-[14px]" />
                    <input value={l.unit} onChange={(e) => set(i, 'unit', e.target.value)} inputMode="decimal" placeholder="0.00" className="input !py-2 text-right text-[14px]" />
                    <span className="hidden text-right text-[14px] tabular-nums sm:block">{money(amount, { exact: true })}</span>
                    <button onClick={() => setLines((ls) => ls.filter((_, n) => n !== i))} className="rounded-full p-1.5 text-ink-3 hover:bg-red-50 hover:text-red-600" title="Remove line"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button onClick={() => setLines((ls) => [...ls, { description: '', qty: '1', unit: '' }])} className="!py-1.5"><Plus className="h-3.5 w-3.5" /> Add line</Button>
              {unused.slice(0, 4).map((p) => (
                <button key={p} onClick={() => setLines((ls) => [...ls.filter((l) => l.description.trim() || l.unit), { description: p, qty: '1', unit: '' }])} className="rounded-full bg-bone px-3 py-1.5 text-[12px] text-ink-2 hover:bg-line">+ {p}</button>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Tax % (materials, if any)"><input value={taxPct} onChange={(e) => setTaxPct(e.target.value)} inputMode="decimal" className="input" /></Field>
            <Field label="Deposit %"><input value={deposit} onChange={(e) => setDeposit(e.target.value)} inputMode="numeric" className="input" /></Field>
            <Field label="Valid until"><input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} className="input" /></Field>
          </div>

          <div className="flex justify-end">
            <dl className="w-full max-w-xs space-y-1.5 rounded-2xl bg-paper p-4 text-[14px]">
              <div className="flex justify-between text-ink-2"><dt>Subtotal</dt><dd className="tabular-nums">{money(totals.subtotal, { exact: true })}</dd></div>
              {totals.tax > 0 && <div className="flex justify-between text-ink-2"><dt>Tax</dt><dd className="tabular-nums">{money(totals.tax, { exact: true })}</dd></div>}
              <div className="flex justify-between border-t border-line pt-2 text-[17px] font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(totals.total, { exact: true })}</dd></div>
              {totals.deposit > 0 && <div className="flex justify-between text-[13px] text-[#b2410f]"><dt>Deposit</dt><dd className="tabular-nums">{money(totals.deposit, { exact: true })}</dd></div>}
            </dl>
          </div>

          <Field label="Notes to the customer"><textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="input resize-none" placeholder="What's included, what's not, materials supplied by the customer…" /></Field>
          <Field label="Terms"><textarea value={terms} onChange={(e) => setTerms(e.target.value)} rows={3} className="input resize-none text-[13px]" /></Field>

          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13.5px] text-red-700">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line px-6 py-4">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="dark" disabled={busy} onClick={() => save(false)}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save draft</Button>
          <Button variant="fire" disabled={busy} onClick={() => save(true)}><Send className="h-4 w-4" /> Save & send</Button>
        </div>
      </div>
    </div>
  );
}
