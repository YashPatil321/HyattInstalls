import { NextResponse } from 'next/server';
import { requireOwner } from '@/lib/auth';
import { addEvent, deleteQuote, getLead, getQuote, updateLead, updateQuote } from '@/lib/store';
import { parseQuoteDraft } from '@/lib/validate';
import { money, OPEN_STAGES, quoteTotals, type Lead } from '@/lib/catalog';
import { emailConfigured, emailQuote, siteUrl, syncToSolidhauz } from '@/lib/notify';

type Ctx = { params: Promise<{ id: string }> };

/** Edit a quote's lines and terms. An accepted quote is locked. */
export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  const q = await getQuote(id);
  if (!q) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  if (q.status === 'accepted') return NextResponse.json({ error: 'This quote was accepted, so it is locked. Make a new one for changes.' }, { status: 409 });
  const parsed = parseQuoteDraft(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const quote = await updateQuote(id, parsed.quote);
  return NextResponse.json({ quote });
}

/**
 * Send it: { action: 'send', message?, email?: boolean }.
 * Marks it sent, moves the lead to Quoted, emails the customer when email is
 * set up, and always returns the customer link so it can be texted.
 */
export async function POST(req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (body?.action !== 'send') return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
  const q = await getQuote(id);
  if (!q) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const lead = await getLead(q.lead_id);
  if (!lead) return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
  if (q.status === 'accepted') return NextResponse.json({ error: 'Already accepted.' }, { status: 409 });

  const link = `${siteUrl()}/q/${q.token}`;
  let emailed: { sent: boolean; reason?: string } = { sent: false, reason: 'Not emailed.' };
  if (body?.email !== false && lead.email && emailConfigured()) emailed = await emailQuote(q, lead, typeof body?.message === 'string' ? body.message.slice(0, 2000) : null);
  else if (!lead.email) emailed = { sent: false, reason: 'No email on file — text or share the link.' };
  else if (!emailConfigured()) emailed = { sent: false, reason: 'Email is not set up yet — text or share the link.' };

  const quote = await updateQuote(id, { status: q.status === 'draft' || q.status === 'declined' ? 'sent' : q.status, sent_at: new Date().toISOString() });
  const total = quoteTotals(q).total;
  const patch: Partial<Lead> = {};
  if (OPEN_STAGES.includes(lead.stage) && lead.stage !== 'quoted') patch.stage = 'quoted';
  if (!lead.value_cents) patch.value_cents = total;
  let updated = lead;
  if (Object.keys(patch).length) updated = (await updateLead(lead.id, patch)) ?? lead;
  await addEvent(lead.id, 'quote', `Sent ${q.number} — ${money(total)}${emailed.sent ? ` by email to ${lead.email}` : ''}`, 'owner');
  if (patch.stage) await syncToSolidhauz(updated, 'quoted', `${q.number} for ${money(total)}`);
  return NextResponse.json({ quote, link, emailed });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  const q = await getQuote(id);
  if (!q) return NextResponse.json({ ok: true });
  if (q.status === 'accepted') return NextResponse.json({ error: 'An accepted quote cannot be deleted.' }, { status: 409 });
  await deleteQuote(id);
  await addEvent(q.lead_id, 'quote', `Deleted ${q.number}`, 'owner');
  return NextResponse.json({ ok: true });
}
