import { NextResponse } from 'next/server';
import { requireOwner } from '@/lib/auth';
import { addEvent, createQuote, getLead } from '@/lib/store';
import { parseQuoteDraft } from '@/lib/validate';
import { money, quoteTotals } from '@/lib/catalog';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const parsed = parseQuoteDraft(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const quote = await createQuote(id, parsed.quote);
  await addEvent(id, 'quote', `Drafted ${quote.number} — ${money(quoteTotals(quote).total)}`, 'owner');
  return NextResponse.json({ quote }, { status: 201 });
}
