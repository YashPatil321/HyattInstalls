'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, Eye, FileText, Loader2, Mail, MapPin, MessageSquare, Pencil, Phone, Plus, Send, Trash2, X } from 'lucide-react';
import { BUSINESS, money, quoteTotals, serviceLabel, SERVICES, STAGES, type Lead, type LeadEvent, type Quote, type Stage } from '@/lib/catalog';
import { ago, Button, cx, Field, QUOTE_TONE, SourceChip, STAGE_DOT, toLocalInput } from './ui';
import QuoteEditor from './QuoteEditor';

interface Data { lead: Lead; events: LeadEvent[]; quotes: Quote[] }

export default function LeadDrawer({ id, emailReady, onClose, onChange }: { id: string; emailReady: boolean; onClose: () => void; onChange: () => void }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [quoteEdit, setQuoteEdit] = useState<Quote | 'new' | null>(null);
  const [shared, setShared] = useState<{ quote: Quote; link: string; emailed: { sent: boolean; reason?: string } } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/dashboard/leads/${id}`, { cache: 'no-store' });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) setError(body.error || 'Could not load this lead.');
    else setData(body);
  }, [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !quoteEdit) onClose(); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose, quoteEdit]);

  async function patch(body: Record<string, unknown>) {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/dashboard/leads/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) setError(out.error || 'Could not save.');
    await load();
    onChange();
    setBusy(false);
    return res.ok;
  }

  async function sendQuote(q: Quote, email: boolean) {
    setBusy(true);
    setError('');
    const res = await fetch(`/api/dashboard/quotes/${q.id}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'send', email }) });
    const out = await res.json().catch(() => ({}));
    if (!res.ok) setError(out.error || 'Could not send.');
    else setShared(out);
    await load();
    onChange();
    setBusy(false);
  }

  async function removeQuote(q: Quote) {
    if (!confirm(`Delete ${q.number}?`)) return;
    await fetch(`/api/dashboard/quotes/${q.id}`, { method: 'DELETE' });
    await load();
    onChange();
  }

  async function removeLead() {
    if (!data || !confirm(`Delete ${data.lead.name} and all their quotes? This cannot be undone.`)) return;
    await fetch(`/api/dashboard/leads/${id}`, { method: 'DELETE' });
    onChange();
    onClose();
  }

  const lead = data?.lead;
  const smsHref = (link: string) => lead?.phone ? `sms:${lead.phone.replace(/[^\d+]/g, '')}?&body=${encodeURIComponent(`Hi ${lead.name.split(' ')[0]}, here's your quote from ${BUSINESS.name}: ${link}`)}` : null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-ink/20 backdrop-blur-[2px]" onClick={onClose}>
      <aside onClick={(e) => e.stopPropagation()} className="flex h-full w-full max-w-[560px] flex-col overflow-hidden bg-[#fbfaf7] shadow-2xl animate-rise">
        {!lead ? (
          <div className="grid flex-1 place-items-center text-ink-3">{error || <Loader2 className="h-5 w-5 animate-spin" />}</div>
        ) : (
          <>
            {/* Header */}
            <div className="border-b border-line bg-white px-6 pb-4 pt-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2"><SourceChip source={lead.source} /><span className="text-[12px] text-ink-3">Added {ago(lead.created_at)}</span></div>
                  <h2 className="mt-1.5 truncate text-[22px] font-semibold tracking-[-0.02em]">{lead.name}</h2>
                  <p className="text-[13.5px] text-ink-2">{serviceLabel(lead.service)}{lead.timeline ? ` · ${lead.timeline}` : ''}</p>
                </div>
                <button onClick={onClose} className="rounded-full p-2 text-ink-3 hover:bg-bone hover:text-ink"><X className="h-5 w-5" /></button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {lead.phone && <a href={`tel:${lead.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-[13px] text-white"><Phone className="h-3.5 w-3.5" /> Call</a>}
                {lead.phone && <a href={`sms:${lead.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px]"><MessageSquare className="h-3.5 w-3.5" /> Text</a>}
                {lead.email && <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px]"><Mail className="h-3.5 w-3.5" /> Email</a>}
                {lead.address && <a href={`https://maps.google.com/?q=${encodeURIComponent(`${lead.address} ${lead.zip ?? ''}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-1.5 text-[13px]"><MapPin className="h-3.5 w-3.5" /> Map</a>}
              </div>
              {/* Stage stepper */}
              <div className="mt-4 flex flex-wrap gap-1">
                {STAGES.map((s) => (
                  <button key={s.key} disabled={busy} onClick={() => {
                    if (s.key === 'lost') { const r = prompt('Why was it lost? (optional)') ; if (r === null) return; patch({ stage: 'lost', lost_reason: r }); }
                    else patch({ stage: s.key });
                  }}
                    className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-medium transition-all', lead.stage === s.key ? 'bg-ink text-white' : 'bg-bone text-ink-2 hover:bg-line')}>
                    <span className={cx('h-1.5 w-1.5 rounded-full', STAGE_DOT[s.key as Stage])} />{s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-[13.5px] text-red-700">{error}</p>}

              {lead.source === 'solidhauz' && (
                <div className="rounded-2xl bg-coal p-4 text-white">
                  <p className="text-[11.5px] font-medium uppercase tracking-[0.12em] text-flame">Sent by SolidHauz</p>
                  <p className="mt-1 text-[13.5px] text-white/80">{lead.external_note || 'No note.'}</p>
                  <p className="mt-2 text-[11.5px] text-white/50">Stage changes and quotes are shared back with SolidHauz automatically.</p>
                </div>
              )}

              {/* Job */}
              <section className="grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-4">
                <Field label="Job value">
                  <input key={`v${lead.value_cents}`} defaultValue={lead.value_cents != null ? lead.value_cents / 100 : ''} placeholder="$0" inputMode="decimal" className="input"
                    onBlur={(e) => { const v = e.target.value.trim(); const cur = lead.value_cents != null ? String(lead.value_cents / 100) : ''; if (v.replace(/[$,]/g, '') !== cur) patch({ value: v }); }} />
                </Field>
                <Field label="Install / visit date">
                  <input key={`d${lead.scheduled_at}`} type="datetime-local" defaultValue={toLocalInput(lead.scheduled_at)} className="input"
                    onBlur={(e) => { const v = e.target.value ? new Date(e.target.value).toISOString() : null; if (v !== lead.scheduled_at) patch({ scheduled_at: v }); }} />
                </Field>
                {lead.stage === 'lost' && lead.lost_reason && <p className="col-span-2 text-[13px] text-ink-3">Lost: {lead.lost_reason}</p>}
              </section>

              {/* Contact */}
              <section className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-semibold">Contact & project</h3>
                  <button onClick={() => setEditing((x) => !x)} className="inline-flex items-center gap-1 text-[12.5px] text-ink-3 hover:text-ink"><Pencil className="h-3.5 w-3.5" /> {editing ? 'Cancel' : 'Edit'}</button>
                </div>
                {editing ? (
                  <form className="mt-3 grid grid-cols-2 gap-3" onSubmit={async (e) => {
                    e.preventDefault();
                    const d = Object.fromEntries(new FormData(e.currentTarget).entries());
                    if (await patch(d)) setEditing(false);
                  }}>
                    <Field label="Name" className="col-span-2"><input name="name" defaultValue={lead.name} className="input" /></Field>
                    <Field label="Phone"><input name="phone" defaultValue={lead.phone ?? ''} className="input" /></Field>
                    <Field label="Email"><input name="email" defaultValue={lead.email ?? ''} className="input" /></Field>
                    <Field label="Address"><input name="address" defaultValue={lead.address ?? ''} className="input" /></Field>
                    <Field label="ZIP"><input name="zip" defaultValue={lead.zip ?? ''} className="input" /></Field>
                    <Field label="Service" className="col-span-2">
                      <select name="service" defaultValue={lead.service ?? ''} className="input">
                        <option value="">General</option>
                        {SERVICES.map((s) => <option key={s.key} value={s.key}>{s.title}</option>)}
                      </select>
                    </Field>
                    <div className="col-span-2 flex justify-end"><Button variant="dark" disabled={busy}>Save</Button></div>
                  </form>
                ) : (
                  <dl className="mt-3 grid grid-cols-[90px_1fr] gap-y-1.5 text-[13.5px]">
                    <dt className="text-ink-3">Phone</dt><dd>{lead.phone || '—'}</dd>
                    <dt className="text-ink-3">Email</dt><dd className="truncate">{lead.email || '—'}</dd>
                    <dt className="text-ink-3">Address</dt><dd>{[lead.address, lead.zip].filter(Boolean).join(' ') || '—'}</dd>
                  </dl>
                )}
                {lead.message && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-paper p-3 text-[13.5px] text-ink-2">{lead.message}</p>}
              </section>

              {/* Quotes */}
              <section className="rounded-2xl border border-line bg-white p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-semibold">Quotes</h3>
                  <Button variant="fire" className="!px-3 !py-1.5 !text-[12.5px]" onClick={() => setQuoteEdit('new')}><Plus className="h-3.5 w-3.5" /> New quote</Button>
                </div>
                {shared && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[13px]">
                    <p className="flex items-center gap-1.5 font-medium text-emerald-800"><Check className="h-4 w-4" /> {shared.quote.number} sent{shared.emailed.sent ? ` to ${lead.email}` : ''}.</p>
                    {!shared.emailed.sent && <p className="mt-1 text-emerald-800/80">{shared.emailed.reason}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      <button onClick={() => { navigator.clipboard.writeText(shared.link); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12.5px] ring-1 ring-emerald-200">
                        <Copy className="h-3.5 w-3.5" /> {copied ? 'Copied!' : 'Copy link'}
                      </button>
                      {smsHref(shared.link) && <a href={smsHref(shared.link)!} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12.5px] ring-1 ring-emerald-200"><MessageSquare className="h-3.5 w-3.5" /> Text it</a>}
                    </div>
                  </div>
                )}
                {data.quotes.length ? (
                  <ul className="mt-3 divide-y divide-line">
                    {data.quotes.map((q) => (
                      <li key={q.id} className="py-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 text-[14px] font-medium"><FileText className="h-4 w-4 text-ink-3" />{q.number}<span className={cx('rounded-full px-2 py-0.5 text-[11px] font-medium capitalize', QUOTE_TONE[q.status])}>{q.status}</span></p>
                            <p className="truncate text-[12.5px] text-ink-3">{q.title} · {q.status === 'accepted' ? `signed by ${q.accepted_name}` : q.sent_at ? `sent ${ago(q.sent_at)}` : `drafted ${ago(q.created_at)}`}</p>
                          </div>
                          <p className="text-[15px] font-semibold tabular-nums">{money(quoteTotals(q).total)}</p>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {q.status !== 'accepted' && <Button className="!px-3 !py-1 !text-[12px]" onClick={() => setQuoteEdit(q)}><Pencil className="h-3 w-3" /> Edit</Button>}
                          <a href={`/dashboard/quotes/${q.id}`} target="_blank" className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1 text-[12px] text-ink-2 hover:text-ink"><Eye className="h-3 w-3" /> Preview</a>
                          {q.status !== 'accepted' && (
                            <Button variant="dark" className="!px-3 !py-1 !text-[12px]" disabled={busy} onClick={() => sendQuote(q, true)}>
                              <Send className="h-3 w-3" /> {q.status === 'draft' ? (emailReady && lead.email ? 'Send' : 'Get link') : 'Resend'}
                            </Button>
                          )}
                          {q.status !== 'draft' && <button onClick={() => { navigator.clipboard.writeText(`${location.origin}/q/${q.token}`); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-3 py-1 text-[12px] text-ink-2 hover:text-ink"><Copy className="h-3 w-3" /> Link</button>}
                          {q.status !== 'accepted' && <button onClick={() => removeQuote(q)} className="ml-auto rounded-full p-1.5 text-ink-3 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>}
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : <p className="mt-3 text-[13px] text-ink-3">No quotes yet. Build one after the walkthrough.</p>}
              </section>

              {/* Notes & timeline */}
              <section className="rounded-2xl border border-line bg-white p-4">
                <h3 className="text-[13px] font-semibold">Notes & activity</h3>
                <form className="mt-3" onSubmit={async (e) => { e.preventDefault(); if (!note.trim()) return; if (await patch({ note })) setNote(''); }}>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="Called, left voicemail… measured, needs 2 fillers…" className="input resize-none text-[13.5px]" />
                  <div className="mt-2 flex justify-end"><Button variant="dark" disabled={busy || !note.trim()} className="!py-1.5">Add note</Button></div>
                </form>
                <ol className="mt-3 space-y-3 border-l border-line pl-4">
                  {data.events.map((e) => (
                    <li key={e.id} className="relative">
                      <span className={cx('absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white', e.kind === 'note' ? 'bg-ink' : e.kind === 'quote' ? 'bg-ember' : e.kind === 'stage' ? 'bg-amber-400' : 'bg-stone-300')} />
                      <p className={cx('whitespace-pre-wrap text-[13.5px]', e.kind === 'note' ? 'text-ink' : 'text-ink-2')}>{e.body}</p>
                      <p className="text-[11.5px] text-ink-3">{ago(e.created_at)}{e.actor && e.actor !== 'owner' ? ` · ${e.actor}` : ''}</p>
                    </li>
                  ))}
                </ol>
              </section>

              <button onClick={removeLead} className="mx-auto flex items-center gap-1.5 text-[12.5px] text-ink-3 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /> Delete lead</button>
            </div>
          </>
        )}
      </aside>
      {quoteEdit && lead && (
        <QuoteEditor lead={lead} quote={quoteEdit === 'new' ? null : quoteEdit} onClose={() => setQuoteEdit(null)}
          onSaved={async (q, send) => { setQuoteEdit(null); await load(); onChange(); if (send) await sendQuote(q, true); }} />
      )}
    </div>
  );
}
