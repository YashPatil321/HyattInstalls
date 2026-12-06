import 'server-only';
import { randomBytes, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Lead, LeadEvent, Quote, Source, Stage } from './catalog';
import type { LeadInput, QuoteDraft } from './validate';

/**
 * Where leads, their timelines and quotes live.
 *
 * In production: Supabase (SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY, tables in
 * supabase/migrations). Without those, on a dev machine, a JSON file in .data/
 * so the site and dashboard work out of the box.
 */

type QuoteRow = Omit<Quote, 'number'> & { seq: number };
interface FileDb { leads: Lead[]; events: LeadEvent[]; quotes: QuoteRow[] }

const quoteNumber = (seq: number) => `Q-${1000 + seq}`;
const toQuote = (r: QuoteRow): Quote => ({ ...r, number: quoteNumber(r.seq), items: r.items ?? [] });
const now = () => new Date().toISOString();
export const newToken = () => randomBytes(18).toString('base64url');

let sb: SupabaseClient | null = null;
export function supabase(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_FILE_STORE) {
      throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY: the file store is for development only.');
    }
    return null;
  }
  sb ??= createClient(url, key, { auth: { persistSession: false } });
  return sb;
}

// ── File store (development) ───────────────────────────────────────────────

const FILE = path.join(process.cwd(), '.data', 'db.json');
let chain: Promise<unknown> = Promise.resolve();

async function readFile(): Promise<FileDb> {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    return { leads: [], events: [], quotes: [] };
  }
}

/** Serialise writes so two requests never clobber each other. */
function withFile<T>(fn: (db: FileDb) => T | Promise<T>, write = false): Promise<T> {
  const run = chain.then(async () => {
    const db = await readFile();
    const out = await fn(db);
    if (write) {
      await fs.mkdir(path.dirname(FILE), { recursive: true });
      await fs.writeFile(FILE, JSON.stringify(db, null, 2));
    }
    return out;
  });
  chain = run.catch(() => {});
  return run;
}

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

// ── Leads ──────────────────────────────────────────────────────────────────

export async function listLeads(): Promise<Lead[]> {
  const db = supabase();
  if (db) return must(await db.from('leads').select('*').order('last_activity_at', { ascending: false }).limit(2000));
  return withFile((f) => [...f.leads].sort((a, b) => b.last_activity_at.localeCompare(a.last_activity_at)));
}

export async function getLead(id: string): Promise<Lead | null> {
  const db = supabase();
  if (db) return must(await db.from('leads').select('*').eq('id', id).maybeSingle());
  return withFile((f) => f.leads.find((l) => l.id === id) ?? null);
}

export async function findLeadByExternalId(externalId: string): Promise<Lead | null> {
  const db = supabase();
  if (db) return must(await db.from('leads').select('*').eq('external_id', externalId).maybeSingle());
  return withFile((f) => f.leads.find((l) => l.external_id === externalId) ?? null);
}

export async function createLead(
  input: LeadInput,
  meta: { source: Source; external_id?: string | null; external_note?: string | null; actor?: string },
): Promise<Lead> {
  const t = now();
  const lead: Lead = {
    id: randomUUID(),
    source: meta.source,
    stage: 'new',
    ...input,
    value_cents: null,
    scheduled_at: null,
    lost_reason: null,
    external_id: meta.external_id ?? null,
    external_note: meta.external_note ?? null,
    created_at: t,
    updated_at: t,
    last_activity_at: t,
  };
  const db = supabase();
  if (db) must(await db.from('leads').insert(lead));
  else await withFile((f) => { f.leads.push(lead); }, true);
  const from = meta.source === 'solidhauz' ? 'Sent over by SolidHauz' : meta.source === 'website' ? 'Came in from the website' : 'Added by hand';
  await addEvent(lead.id, 'created', [from, meta.external_note].filter(Boolean).join(' — '), meta.actor ?? null);
  return lead;
}

export async function updateLead(id: string, patch: Partial<Lead>): Promise<Lead | null> {
  const full = { ...patch, updated_at: now(), last_activity_at: now() };
  const db = supabase();
  if (db) return must(await db.from('leads').update(full).eq('id', id).select('*').maybeSingle());
  return withFile((f) => {
    const l = f.leads.find((x) => x.id === id);
    if (!l) return null;
    Object.assign(l, full);
    return l;
  }, true);
}

export async function deleteLead(id: string): Promise<void> {
  const db = supabase();
  if (db) { must(await db.from('leads').delete().eq('id', id)); return; }
  await withFile((f) => {
    f.leads = f.leads.filter((l) => l.id !== id);
    f.events = f.events.filter((e) => e.lead_id !== id);
    f.quotes = f.quotes.filter((q) => q.lead_id !== id);
  }, true);
}

export async function addEvent(leadId: string, kind: LeadEvent['kind'], body: string | null, actor: string | null) {
  const ev: LeadEvent = { id: randomUUID(), lead_id: leadId, kind, body, actor, created_at: now() };
  const db = supabase();
  if (db) must(await db.from('lead_events').insert(ev));
  else await withFile((f) => { f.events.push(ev); }, true);
  return ev;
}

export async function listEvents(leadId: string): Promise<LeadEvent[]> {
  const db = supabase();
  if (db) return must(await db.from('lead_events').select('*').eq('lead_id', leadId).order('created_at', { ascending: false }).limit(300));
  return withFile((f) => f.events.filter((e) => e.lead_id === leadId).sort((a, b) => b.created_at.localeCompare(a.created_at)));
}

export async function setStage(lead: Lead, stage: Stage, actor: string | null, reason?: string | null) {
  if (lead.stage === stage) return lead;
  const updated = await updateLead(lead.id, { stage, ...(stage === 'lost' && reason ? { lost_reason: reason } : {}) });
  await addEvent(lead.id, 'stage', `Moved to ${stage.replace('_', ' ')}${reason ? ` — ${reason}` : ''}`, actor);
  return updated ?? lead;
}

// ── Quotes ─────────────────────────────────────────────────────────────────

export async function listQuotes(leadId?: string): Promise<Quote[]> {
  const db = supabase();
  if (db) {
    let q = db.from('quotes').select('*').order('created_at', { ascending: false }).limit(1000);
    if (leadId) q = q.eq('lead_id', leadId);
    return (must(await q) as QuoteRow[]).map(toQuote);
  }
  return withFile((f) =>
    f.quotes.filter((q) => !leadId || q.lead_id === leadId).sort((a, b) => b.created_at.localeCompare(a.created_at)).map(toQuote),
  );
}

export async function getQuote(id: string): Promise<Quote | null> {
  const db = supabase();
  if (db) {
    const r = must(await db.from('quotes').select('*').eq('id', id).maybeSingle()) as QuoteRow | null;
    return r ? toQuote(r) : null;
  }
  return withFile((f) => { const r = f.quotes.find((q) => q.id === id); return r ? toQuote(r) : null; });
}

export async function getQuoteByToken(token: string): Promise<Quote | null> {
  if (!token || token.length < 16) return null;
  const db = supabase();
  if (db) {
    const r = must(await db.from('quotes').select('*').eq('token', token).maybeSingle()) as QuoteRow | null;
    return r ? toQuote(r) : null;
  }
  return withFile((f) => { const r = f.quotes.find((q) => q.token === token); return r ? toQuote(r) : null; });
}

export async function createQuote(leadId: string, draft: QuoteDraft): Promise<Quote> {
  const t = now();
  const base = {
    id: randomUUID(),
    lead_id: leadId,
    token: newToken(),
    status: 'draft' as const,
    ...draft,
    sent_at: null,
    viewed_at: null,
    accepted_at: null,
    accepted_name: null,
    declined_at: null,
    decline_reason: null,
    created_at: t,
    updated_at: t,
  };
  const db = supabase();
  if (db) {
    // seq is an identity column: the database numbers quotes.
    const r = must(await db.from('quotes').insert(base).select('*').single()) as QuoteRow;
    return toQuote(r);
  }
  return withFile((f) => {
    const row: QuoteRow = { ...base, seq: f.quotes.reduce((m, q) => Math.max(m, q.seq), 0) + 1 };
    f.quotes.push(row);
    return toQuote(row);
  }, true);
}

export async function updateQuote(id: string, patch: Partial<Omit<Quote, 'id' | 'number'>>): Promise<Quote | null> {
  const full = { ...patch, updated_at: now() };
  const db = supabase();
  if (db) {
    const r = must(await db.from('quotes').update(full).eq('id', id).select('*').maybeSingle()) as QuoteRow | null;
    return r ? toQuote(r) : null;
  }
  return withFile((f) => {
    const q = f.quotes.find((x) => x.id === id);
    if (!q) return null;
    Object.assign(q, full);
    return toQuote(q);
  }, true);
}

export async function deleteQuote(id: string): Promise<void> {
  const db = supabase();
  if (db) { must(await db.from('quotes').delete().eq('id', id)); return; }
  await withFile((f) => { f.quotes = f.quotes.filter((q) => q.id !== id); }, true);
}
