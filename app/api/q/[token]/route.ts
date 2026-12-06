import { NextResponse } from 'next/server';
import { addEvent, getLead, getQuoteByToken, updateLead, updateQuote } from '@/lib/store';
import { money, quoteTotals } from '@/lib/catalog';
import { clip } from '@/lib/validate';
import { notifyQuoteDecision, syncToSolidhauz } from '@/lib/notify';

/** The customer accepts (with their typed name as signature) or declines a quote. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const q = await getQuoteByToken(token);
  if (!q) return NextResponse.json({ error: 'This quote link is not valid.' }, { status: 404 });
  if (q.status === 'accepted') return NextResponse.json({ error: 'This quote was already accepted.' }, { status: 409 });
  if (q.status === 'draft') return NextResponse.json({ error: 'This quote is not ready yet.' }, { status: 409 });
  if (q.valid_until && new Date(q.valid_until).getTime() < Date.now() - 86_400_000) {
    return NextResponse.json({ error: 'This quote has expired. Please contact us for an updated price.' }, { status: 410 });
  }
  const lead = await getLead(q.lead_id);
  if (!lead) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const body = await req.json().catch(() => ({}));
  const t = new Date().toISOString();

  if (body?.action === 'accept') {
    const name = clip(body?.name, 120);
    if (!name || name.length < 2) return NextResponse.json({ error: 'Type your full name to accept.' }, { status: 400 });
    if (!body?.agree) return NextResponse.json({ error: 'Please tick the box to agree to the terms.' }, { status: 400 });
    const quote = (await updateQuote(q.id, { status: 'accepted', accepted_at: t, accepted_name: name }))!;
    const total = quoteTotals(q).total;
    const updated = (await updateLead(lead.id, { stage: lead.stage === 'completed' ? 'completed' : 'scheduled', value_cents: total })) ?? lead;
    await addEvent(lead.id, 'quote', `${name} accepted ${q.number} — ${money(total)}`, 'customer');
    await notifyQuoteDecision(quote, lead);
    await syncToSolidhauz(updated, 'quote_accepted', `${q.number} for ${money(total)}`);
    return NextResponse.json({ ok: true, status: 'accepted' });
  }
  if (body?.action === 'decline') {
    const reason = clip(body?.reason, 500);
    const quote = (await updateQuote(q.id, { status: 'declined', declined_at: t, decline_reason: reason }))!;
    await updateLead(lead.id, {});
    await addEvent(lead.id, 'quote', `Customer declined ${q.number}${reason ? ` — ${reason}` : ''}`, 'customer');
    await notifyQuoteDecision(quote, lead);
    return NextResponse.json({ ok: true, status: 'declined' });
  }
  return NextResponse.json({ error: 'Unknown action.' }, { status: 400 });
}
