import { NextResponse } from 'next/server';
import { isPartner } from '@/lib/auth';
import { createLead, findLeadByExternalId, listQuotes } from '@/lib/store';
import { parseLeadInput, clip } from '@/lib/validate';
import { notifyNewLead } from '@/lib/notify';
import { quoteTotals, stageLabel } from '@/lib/catalog';

/**
 * The SolidHauz connection.
 *
 * POST  Authorization: Bearer <PARTNER_API_KEY>
 *       { external_id, name, phone?, email?, address?, zip?, service?, message?, timeline?, note? }
 *       → drops the lead on the board as "From SolidHauz". Sending the same
 *         external_id twice returns the existing lead (idempotent).
 * GET   ?external_id=… → where that lead stands now.
 */

function status(lead: Awaited<ReturnType<typeof findLeadByExternalId>>, quotes: Awaited<ReturnType<typeof listQuotes>> = []) {
  if (!lead) return null;
  return {
    installer_lead_id: lead.id,
    external_id: lead.external_id,
    stage: lead.stage,
    stage_label: stageLabel(lead.stage),
    value_cents: lead.value_cents,
    scheduled_at: lead.scheduled_at,
    updated_at: lead.updated_at,
    quotes: quotes.map((q) => ({ number: q.number, status: q.status, total_cents: quoteTotals(q).total, sent_at: q.sent_at, accepted_at: q.accepted_at })),
  };
}

export async function POST(req: Request) {
  if (!isPartner(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => null);
  const externalId = clip(body?.external_id, 120);
  if (!externalId) return NextResponse.json({ error: 'external_id is required.' }, { status: 400 });
  const existing = await findLeadByExternalId(externalId);
  if (existing) return NextResponse.json({ duplicate: true, ...status(existing) });
  const parsed = parseLeadInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const lead = await createLead(parsed.lead, {
    source: 'solidhauz',
    external_id: externalId,
    external_note: clip(body?.note, 1000),
    actor: clip(body?.sent_by, 120) || 'SolidHauz',
  });
  await notifyNewLead(lead);
  return NextResponse.json(status(lead), { status: 201 });
}

export async function GET(req: Request) {
  if (!isPartner(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const externalId = new URL(req.url).searchParams.get('external_id');
  if (!externalId) return NextResponse.json({ error: 'external_id is required.' }, { status: 400 });
  const lead = await findLeadByExternalId(externalId);
  if (!lead) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  return NextResponse.json(status(lead, await listQuotes(lead.id)));
}
