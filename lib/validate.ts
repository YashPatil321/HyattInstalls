import { isStage, SERVICE_KEYS, type QuoteItem } from './catalog';

/** Input checks shared by the public form, the partner API and the dashboard. */

export const clip = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const t = String(v).trim();
  return t ? t.slice(0, max) : null;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface LeadInput {
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  zip: string | null;
  service: string | null;
  message: string | null;
  timeline: string | null;
}

export function parseLeadInput(body: any): { ok: true; lead: LeadInput } | { ok: false; error: string } {
  const name = clip(body?.name, 120);
  const phone = clip(body?.phone, 40);
  const email = clip(body?.email, 200)?.toLowerCase() ?? null;
  if (!name) return { ok: false, error: 'Please add your name.' };
  if (!phone && !email) return { ok: false, error: 'Please add a phone number or email so we can reach you.' };
  if (email && !EMAIL_RE.test(email)) return { ok: false, error: 'That email address does not look right.' };
  if (phone && phone.replace(/\D/g, '').length < 7) return { ok: false, error: 'That phone number looks too short.' };
  const service = clip(body?.service, 60);
  return {
    ok: true,
    lead: {
      name,
      phone,
      email,
      address: clip(body?.address, 240),
      zip: clip(body?.zip, 12),
      service: service && SERVICE_KEYS.includes(service) ? service : null,
      message: clip(body?.message, 4000),
      timeline: clip(body?.timeline, 60),
    },
  };
}

export function parseLeadPatch(body: any): { ok: true; patch: Record<string, unknown>; note: string | null } | { ok: false; error: string } {
  const patch: Record<string, unknown> = {};
  if (body?.stage !== undefined) {
    if (!isStage(body.stage)) return { ok: false, error: 'Unknown stage.' };
    patch.stage = body.stage;
  }
  if (body?.value !== undefined) {
    if (body.value === null || body.value === '') patch.value_cents = null;
    else {
      const n = Number(String(body.value).replace(/[$,\s]/g, ''));
      if (!Number.isFinite(n) || n < 0 || n > 10_000_000) return { ok: false, error: 'Job value must be a dollar amount.' };
      patch.value_cents = Math.round(n * 100);
    }
  }
  if (body?.scheduled_at !== undefined) {
    if (!body.scheduled_at) patch.scheduled_at = null;
    else {
      const d = new Date(body.scheduled_at);
      if (Number.isNaN(d.getTime())) return { ok: false, error: 'That date does not look right.' };
      patch.scheduled_at = d.toISOString();
    }
  }
  if (body?.lost_reason !== undefined) patch.lost_reason = clip(body.lost_reason, 300);
  if (body?.name !== undefined) {
    const n = clip(body.name, 120);
    if (!n) return { ok: false, error: 'Name is required.' };
    patch.name = n;
  }
  if (body?.service !== undefined) {
    const s = clip(body.service, 60);
    patch.service = s && SERVICE_KEYS.includes(s) ? s : null;
  }
  for (const k of ['phone', 'email', 'address', 'zip', 'timeline'] as const) {
    if (body?.[k] !== undefined) patch[k] = clip(body[k], k === 'address' ? 240 : 200);
  }
  if (typeof patch.email === 'string' && !EMAIL_RE.test(patch.email)) return { ok: false, error: 'That email address does not look right.' };
  const note = clip(body?.note, 4000);
  if (!Object.keys(patch).length && !note) return { ok: false, error: 'Nothing to change.' };
  return { ok: true, patch, note };
}

export interface QuoteDraft {
  title: string;
  items: QuoteItem[];
  tax_bps: number;
  deposit_pct: number;
  notes: string | null;
  terms: string | null;
  valid_until: string | null;
}

export function parseQuoteDraft(body: any): { ok: true; quote: QuoteDraft } | { ok: false; error: string } {
  const title = clip(body?.title, 160) || 'Installation quote';
  if (!Array.isArray(body?.items)) return { ok: false, error: 'Add at least one line.' };
  const items: QuoteItem[] = [];
  for (const raw of body.items.slice(0, 60)) {
    const description = clip(raw?.description, 400);
    const qty = Number(raw?.qty ?? 1);
    const unit = Number(String(raw?.unit ?? raw?.unit_price ?? '').replace(/[$,\s]/g, ''));
    if (!description && !unit) continue;
    if (!description) return { ok: false, error: 'Every line needs a description.' };
    if (!Number.isFinite(qty) || qty <= 0 || qty > 100000) return { ok: false, error: `Check the quantity on "${description}".` };
    if (!Number.isFinite(unit) || unit < -1_000_000 || unit > 1_000_000) return { ok: false, error: `Check the price on "${description}".` };
    items.push({ description, qty: Math.round(qty * 100) / 100, unit_cents: Math.round(unit * 100) });
  }
  if (!items.length) return { ok: false, error: 'Add at least one line.' };
  const taxPct = Number(body?.tax_pct ?? 0);
  if (!Number.isFinite(taxPct) || taxPct < 0 || taxPct > 20) return { ok: false, error: 'Tax must be between 0 and 20%.' };
  const deposit = Number(body?.deposit_pct ?? 0);
  if (!Number.isFinite(deposit) || deposit < 0 || deposit > 100) return { ok: false, error: 'Deposit must be between 0 and 100%.' };
  let valid_until: string | null = null;
  if (body?.valid_until) {
    const d = new Date(body.valid_until);
    if (Number.isNaN(d.getTime())) return { ok: false, error: 'Check the "valid until" date.' };
    valid_until = d.toISOString();
  }
  return {
    ok: true,
    quote: {
      title,
      items,
      tax_bps: Math.round(taxPct * 100),
      deposit_pct: Math.round(deposit),
      notes: clip(body?.notes, 4000),
      terms: clip(body?.terms, 4000),
      valid_until,
    },
  };
}
