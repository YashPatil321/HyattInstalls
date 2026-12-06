import { NextResponse } from 'next/server';
import { requireOwner } from '@/lib/auth';
import { addEvent, deleteLead, getLead, listEvents, listQuotes, updateLead } from '@/lib/store';
import { parseLeadPatch } from '@/lib/validate';
import { money, stageLabel, type Lead } from '@/lib/catalog';
import { syncToSolidhauz } from '@/lib/notify';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const [events, quotes] = await Promise.all([listEvents(id), listQuotes(id)]);
  return NextResponse.json({ lead, events, quotes });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  const lead = await getLead(id);
  if (!lead) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const parsed = parseLeadPatch(await req.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const { patch, note } = parsed;
  let updated: Lead = lead;
  if (Object.keys(patch).length) updated = (await updateLead(id, patch as Partial<Lead>)) ?? lead;

  // Timeline: say what changed in plain words.
  if (patch.stage && patch.stage !== lead.stage) {
    await addEvent(id, 'stage', `Moved to ${stageLabel(String(patch.stage))}${patch.stage === 'lost' && patch.lost_reason ? ` — ${patch.lost_reason}` : ''}`, 'owner');
    await syncToSolidhauz(updated, 'stage_changed', note);
  }
  if ('value_cents' in patch && patch.value_cents !== lead.value_cents) {
    await addEvent(id, 'update', `Job value set to ${money(patch.value_cents as number | null)}`, 'owner');
  }
  if ('scheduled_at' in patch && patch.scheduled_at !== lead.scheduled_at) {
    const when = patch.scheduled_at ? new Date(String(patch.scheduled_at)).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Los_Angeles' }) : null;
    await addEvent(id, 'update', when ? `Install scheduled for ${when}` : 'Install date cleared', 'owner');
    if (!patch.stage) await syncToSolidhauz(updated, 'scheduled', when);
  }
  const contact = ['name', 'phone', 'email', 'address', 'zip', 'service', 'timeline'].filter((k) => k in patch);
  if (contact.length) await addEvent(id, 'update', `Updated ${contact.join(', ')}`, 'owner');
  if (note) {
    await addEvent(id, 'note', note, 'owner');
    if (!Object.keys(patch).length) updated = (await updateLead(id, {})) ?? updated;
  }
  return NextResponse.json({ lead: updated });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { id } = await params;
  await deleteLead(id);
  return NextResponse.json({ ok: true });
}
