import { NextResponse } from 'next/server';
import { requireOwner } from '@/lib/auth';
import { createLead, listLeads, listQuotes } from '@/lib/store';
import { parseLeadInput } from '@/lib/validate';

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  const [leads, quotes] = await Promise.all([listLeads(), listQuotes()]);
  return NextResponse.json({ leads, quotes });
}

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const parsed = parseLeadInput(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const lead = await createLead(parsed.lead, { source: 'manual', actor: 'owner' });
  return NextResponse.json({ lead }, { status: 201 });
}
