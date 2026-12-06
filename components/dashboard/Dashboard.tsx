'use client';

import { useCallback, useEffect, useMemo, useState, type DragEvent } from 'react';
import Link from 'next/link';
import { CalendarDays, ExternalLink, FileText, Inbox, LayoutGrid, List, LogOut, Plus, Search, TrendingUp, Users } from 'lucide-react';
import { Logo } from '@/components/site/Flame';
import { money, pipelineTotals, quoteTotals, serviceLabel, STAGES, type Lead, type Quote, type Stage } from '@/lib/catalog';
import { ago, Button, cx, QUOTE_TONE, SourceChip, STAGE_DOT, STAGE_TONE, when } from './ui';
import LeadDrawer from './LeadDrawer';
import AddLead from './AddLead';

type Tab = 'pipeline' | 'quotes';
type View = 'board' | 'list';

export default function Dashboard({ emailReady, partnerReady }: { emailReady: boolean; partnerReady: boolean }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('pipeline');
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('tab') === 'quotes') setTab('quotes');
  }, []);
  const [view, setView] = useState<View>('board');
  const [q, setQ] = useState('');
  const [source, setSource] = useState<'all' | 'website' | 'solidhauz' | 'manual'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard/leads', { cache: 'no-store' });
      if (res.status === 401) { window.location.href = '/dashboard/login'; return; }
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not load leads.');
      setLeads(body.leads);
      setQuotes(body.quotes);
      setError('');
    } catch (e: any) {
      setError(e.message);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
    const id = new URLSearchParams(window.location.search).get('lead');
    if (id) setOpenId(id);
    const t = setInterval(load, 45_000);
    return () => clearInterval(t);
  }, [load]);

  const open = (id: string | null) => {
    setOpenId(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('lead', id);
    else url.searchParams.delete('lead');
    window.history.replaceState(null, '', url);
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return leads.filter((l) => {
      if (source !== 'all' && l.source !== source) return false;
      if (!term) return true;
      return [l.name, l.email, l.phone, l.address, l.zip, serviceLabel(l.service), l.message].some((v) => v?.toLowerCase().includes(term));
    });
  }, [leads, q, source]);

  const totals = useMemo(() => pipelineTotals(leads), [leads]);
  const upcoming = useMemo(
    () => leads.filter((l) => l.scheduled_at && new Date(l.scheduled_at).getTime() > Date.now() - 86_400_000 && l.stage !== 'lost')
      .sort((a, b) => a.scheduled_at!.localeCompare(b.scheduled_at!)).slice(0, 5),
    [leads],
  );
  const quoteCount = useMemo(() => {
    const m = new Map<string, Quote[]>();
    for (const x of quotes) m.set(x.lead_id, [...(m.get(x.lead_id) ?? []), x]);
    return m;
  }, [quotes]);
  const leadName = useMemo(() => new Map(leads.map((l) => [l.id, l.name])), [leads]);

  async function move(id: string, stage: Stage) {
    const lead = leads.find((l) => l.id === id);
    if (!lead || lead.stage === stage) return;
    setLeads((ls) => ls.map((l) => (l.id === id ? { ...l, stage, last_activity_at: new Date().toISOString() } : l)));
    const res = await fetch(`/api/dashboard/leads/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stage }) });
    if (!res.ok) load();
  }

  const onDrop = (stage: Stage) => (e: DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || dragging;
    setOver(null);
    setDragging(null);
    if (id) move(id, stage);
  };

  async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/dashboard/login';
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0"><Logo /></Link>
          <nav className="ml-2 flex items-center gap-1 rounded-full bg-bone p-1">
            {(['pipeline', 'quotes'] as Tab[]).map((t) => (
              <button key={t} onClick={() => setTab(t)} className={cx('rounded-full px-3.5 py-1.5 text-[13px] font-medium capitalize transition-all', tab === t ? 'bg-white text-ink shadow-sm' : 'text-ink-2 hover:text-ink')}>
                {t}
              </button>
            ))}
            <Link href="/dashboard/gallery" className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-ink-2 transition-all hover:text-ink">Gallery</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/" target="_blank" className="hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-ink-2 hover:text-ink sm:inline-flex">
              View site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <Button variant="fire" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Lead</Button>
            <button onClick={signOut} className="rounded-full p-2 text-ink-3 hover:bg-bone hover:text-ink" title="Sign out"><LogOut className="h-4 w-4" /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6">
        {(!emailReady || !partnerReady) && (
          <div className="mb-5 flex flex-wrap gap-2 text-[12.5px]">
            {!emailReady && <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">Email not set up: quotes are shared by link or text. Add RESEND_API_KEY to email them.</span>}
            {!partnerReady && <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-amber-800">SolidHauz connection off: set PARTNER_API_KEY to receive their leads.</span>}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <Stat icon={Inbox} label="New leads" value={totals.fresh} sub="waiting on first contact" accent={totals.fresh > 0} />
          <Stat icon={Users} label="Open pipeline" value={totals.open} sub={`${money(totals.openValue)} in play`} />
          <Stat icon={TrendingUp} label="Won" value={money(totals.wonValue)} sub={totals.winRate == null ? 'no decisions yet' : `${totals.winRate}% win rate`} />
          <Stat icon={FileText} label="Quotes out" value={quotes.filter((x) => x.status === 'sent' || x.status === 'viewed').length} sub={`${quotes.filter((x) => x.status === 'accepted').length} accepted`} />
          <div className="col-span-2 rounded-2xl border border-line bg-white p-4 lg:col-span-1">
            <p className="flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-ink-3"><CalendarDays className="h-3.5 w-3.5" /> Coming up</p>
            {upcoming.length ? (
              <ul className="mt-2 space-y-1.5">
                {upcoming.slice(0, 3).map((l) => (
                  <li key={l.id}>
                    <button onClick={() => open(l.id)} className="flex w-full items-baseline justify-between gap-2 text-left text-[13px] hover:text-ember">
                      <span className="truncate font-medium">{l.name}</span>
                      <span className="shrink-0 text-[12px] text-ink-3">{when(l.scheduled_at)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-[13px] text-ink-3">Nothing scheduled.</p>}
          </div>
        </div>

        {tab === 'pipeline' ? (
          <>
            {/* Toolbar */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, phone, address…" className="input !rounded-full !py-2 !pl-9 text-[13.5px]" />
              </div>
              <div className="flex items-center gap-1 rounded-full border border-line bg-white p-1">
                {(['all', 'solidhauz', 'website', 'manual'] as const).map((s) => (
                  <button key={s} onClick={() => setSource(s)} className={cx('rounded-full px-3 py-1 text-[12.5px] font-medium transition-all', source === s ? 'bg-ink text-white' : 'text-ink-2 hover:text-ink')}>
                    {s === 'all' ? 'All' : s === 'solidhauz' ? 'SolidHauz' : s === 'website' ? 'Website' : 'Added'}
                  </button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-1 rounded-full border border-line bg-white p-1">
                <button onClick={() => setView('board')} className={cx('rounded-full p-1.5', view === 'board' ? 'bg-bone text-ink' : 'text-ink-3')} title="Board"><LayoutGrid className="h-4 w-4" /></button>
                <button onClick={() => setView('list')} className={cx('rounded-full p-1.5', view === 'list' ? 'bg-bone text-ink' : 'text-ink-3')} title="List"><List className="h-4 w-4" /></button>
              </div>
            </div>

            {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[14px] text-red-700">{error}</p>}

            {loading ? (
              <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-64 animate-pulse rounded-2xl bg-white" />)}</div>
            ) : !leads.length ? (
              <Empty onAdd={() => setAdding(true)} />
            ) : view === 'board' ? (
              <div className="mt-5 flex gap-3 overflow-x-auto pb-6">
                {STAGES.map((s) => {
                  const col = filtered.filter((l) => l.stage === s.key);
                  const value = col.reduce((t, l) => t + (l.value_cents ?? 0), 0);
                  return (
                    <section
                      key={s.key}
                      onDragOver={(e) => { e.preventDefault(); setOver(s.key); }}
                      onDragLeave={() => setOver((o) => (o === s.key ? null : o))}
                      onDrop={onDrop(s.key)}
                      className={cx('flex w-[272px] shrink-0 flex-col rounded-2xl border p-2 transition-colors', over === s.key ? 'border-ember-2/60 bg-[#fff6ef]' : 'border-transparent bg-[#efebe4]/70', s.key === 'lost' && 'opacity-80')}
                    >
                      <div className="flex items-center justify-between px-2 pb-2 pt-1">
                        <span className="flex items-center gap-2 text-[13px] font-semibold">
                          <span className={cx('h-2 w-2 rounded-full', STAGE_DOT[s.key])} /> {s.label}
                          <span className="rounded-full bg-white px-1.5 text-[11px] font-medium text-ink-3">{col.length}</span>
                        </span>
                        {value > 0 && <span className="text-[11.5px] tabular-nums text-ink-3">{money(value)}</span>}
                      </div>
                      <div className="flex min-h-[120px] flex-col gap-2">
                        {col.map((l) => (
                          <LeadCard key={l.id} lead={l} quotes={quoteCount.get(l.id) ?? []} onOpen={() => open(l.id)} dragging={dragging === l.id}
                            onDragStart={(e) => { e.dataTransfer.setData('text/plain', l.id); e.dataTransfer.effectAllowed = 'move'; setDragging(l.id); }}
                            onDragEnd={() => { setDragging(null); setOver(null); }} />
                        ))}
                        {!col.length && <p className="px-2 py-6 text-center text-[12px] text-ink-3">{s.hint}</p>}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white">
                <table className="w-full text-[13.5px]">
                  <thead className="bg-paper text-left text-[11.5px] uppercase tracking-[0.1em] text-ink-3">
                    <tr><th className="px-4 py-3 font-medium">Name</th><th className="hidden px-4 py-3 font-medium md:table-cell">Service</th><th className="px-4 py-3 font-medium">Stage</th><th className="hidden px-4 py-3 font-medium sm:table-cell">Source</th><th className="px-4 py-3 text-right font-medium">Value</th><th className="hidden px-4 py-3 text-right font-medium lg:table-cell">Activity</th></tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {filtered.map((l) => (
                      <tr key={l.id} onClick={() => open(l.id)} className="cursor-pointer hover:bg-paper">
                        <td className="px-4 py-3"><p className="font-medium">{l.name}</p><p className="text-[12px] text-ink-3">{l.phone || l.email}</p></td>
                        <td className="hidden px-4 py-3 text-ink-2 md:table-cell">{serviceLabel(l.service)}</td>
                        <td className="px-4 py-3"><span className={cx('rounded-full px-2 py-0.5 text-[11.5px] font-medium ring-1', STAGE_TONE[l.stage])}>{STAGES.find((s) => s.key === l.stage)?.label}</span></td>
                        <td className="hidden px-4 py-3 sm:table-cell"><SourceChip source={l.source} /></td>
                        <td className="px-4 py-3 text-right tabular-nums">{money(l.value_cents)}</td>
                        <td className="hidden px-4 py-3 text-right text-ink-3 lg:table-cell">{ago(l.last_activity_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!filtered.length && <p className="p-8 text-center text-[14px] text-ink-3">No leads match.</p>}
              </div>
            )}
          </>
        ) : (
          <QuotesTable quotes={quotes} leadName={leadName} onOpenLead={open} />
        )}
      </main>

      {openId && <LeadDrawer id={openId} emailReady={emailReady} onClose={() => open(null)} onChange={load} />}
      {adding && <AddLead onClose={() => setAdding(false)} onCreated={(id) => { setAdding(false); load(); open(id); }} />}
    </div>
  );
}

function Stat({ icon: Icon, label, value, sub, accent }: { icon: any; label: string; value: React.ReactNode; sub: string; accent?: boolean }) {
  return (
    <div className={cx('relative overflow-hidden rounded-2xl border bg-white p-4', accent ? 'border-ember-2/50' : 'border-line')}>
      {accent && <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[radial-gradient(circle,rgba(255,138,61,0.35),transparent_70%)]" />}
      <p className="flex items-center gap-1.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-ink-3"><Icon className="h-3.5 w-3.5" /> {label}</p>
      <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.02em] tabular-nums">{value}</p>
      <p className="mt-1.5 text-[12.5px] text-ink-3">{sub}</p>
    </div>
  );
}

function LeadCard({ lead, quotes, onOpen, dragging, onDragStart, onDragEnd }: {
  lead: Lead; quotes: Quote[]; onOpen: () => void; dragging: boolean; onDragStart: (e: DragEvent) => void; onDragEnd: () => void;
}) {
  const latest = quotes[0];
  return (
    <button
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onClick={onOpen}
      className={cx('group w-full rounded-xl border border-line bg-white p-3 text-left shadow-[0_1px_0_rgba(0,0,0,0.03)] transition-all hover:-translate-y-px hover:border-ember-2/40 hover:shadow-[0_12px_24px_-16px_rgba(240,90,26,0.5)]', dragging && 'rotate-1 opacity-50')}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="truncate text-[14px] font-semibold">{lead.name}</p>
        <SourceChip source={lead.source} />
      </div>
      <p className="mt-0.5 truncate text-[12.5px] text-ink-2">{serviceLabel(lead.service)}</p>
      <div className="mt-2.5 flex items-center justify-between text-[11.5px] text-ink-3">
        <span>{lead.zip ? `${lead.zip} · ` : ''}{ago(lead.last_activity_at)}</span>
        {lead.value_cents ? <span className="font-medium tabular-nums text-ink">{money(lead.value_cents)}</span> : null}
      </div>
      {(lead.scheduled_at || latest) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {lead.scheduled_at && <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[11px] text-emerald-700">📅 {when(lead.scheduled_at)}</span>}
          {latest && <span className={cx('rounded-md px-1.5 py-0.5 text-[11px] capitalize', QUOTE_TONE[latest.status])}>{latest.number} · {latest.status}</span>}
        </div>
      )}
    </button>
  );
}

function QuotesTable({ quotes, leadName, onOpenLead }: { quotes: Quote[]; leadName: Map<string, string>; onOpenLead: (id: string) => void }) {
  if (!quotes.length) return <div className="mt-6 rounded-2xl border border-dashed border-line bg-white p-12 text-center text-[14px] text-ink-3">No quotes yet. Open a lead and click <b>New quote</b>.</div>;
  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
      <table className="w-full text-[13.5px]">
        <thead className="bg-paper text-left text-[11.5px] uppercase tracking-[0.1em] text-ink-3">
          <tr><th className="px-4 py-3 font-medium">Quote</th><th className="px-4 py-3 font-medium">Customer</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Total</th><th className="hidden px-4 py-3 text-right font-medium sm:table-cell">Updated</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {quotes.map((x) => (
            <tr key={x.id} onClick={() => onOpenLead(x.lead_id)} className="cursor-pointer hover:bg-paper">
              <td className="px-4 py-3"><p className="font-medium">{x.number}</p><p className="truncate text-[12px] text-ink-3">{x.title}</p></td>
              <td className="px-4 py-3">{leadName.get(x.lead_id) ?? '—'}</td>
              <td className="px-4 py-3"><span className={cx('rounded-full px-2 py-0.5 text-[11.5px] font-medium capitalize', QUOTE_TONE[x.status])}>{x.status}</span></td>
              <td className="px-4 py-3 text-right font-medium tabular-nums">{money(quoteTotals(x).total)}</td>
              <td className="hidden px-4 py-3 text-right text-ink-3 sm:table-cell">{ago(x.updated_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Empty({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-line bg-white px-6 py-16 text-center">
      <div className="bg-fire grid h-12 w-12 place-items-center rounded-2xl text-white"><Inbox className="h-6 w-6" /></div>
      <h2 className="mt-4 text-[18px] font-semibold">No leads yet</h2>
      <p className="mt-1 max-w-md text-[14px] text-ink-2">Leads from your website and from SolidHauz land here automatically. You can also add one by hand.</p>
      <Button variant="dark" className="mt-5" onClick={onAdd}><Plus className="h-4 w-4" /> Add a lead</Button>
    </div>
  );
}
