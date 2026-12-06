import { NextResponse } from 'next/server';
import { parseLeadInput } from '@/lib/validate';
import { createLead } from '@/lib/store';
import { notifyNewLead } from '@/lib/notify';
import { verifyCaptcha } from '@/lib/captcha';

/** The quote request form on the public site. */

const hits = new Map<string, number[]>();
function limited(ip: string) {
  const t = Date.now();
  const recent = (hits.get(ip) ?? []).filter((x) => t - x < 10 * 60_000);
  recent.push(t);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  // Honeypot: a field people never see. Bots fill it; pretend it worked.
  if (body?.company_website) return NextResponse.json({ ok: true });
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (limited(ip)) return NextResponse.json({ error: 'Too many requests. Please call or try again in a few minutes.' }, { status: 429 });

  const parsed = parseLeadInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  if (!(await verifyCaptcha(body?.captcha, ip))) {
    return NextResponse.json({ error: "That check didn't match. Please try the new one below.", captcha: true }, { status: 400 });
  }
  try {
    const lead = await createLead(parsed.lead, { source: 'website', actor: 'website' });
    await notifyNewLead(lead);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e: any) {
    console.error('[leads] create failed', e);
    return NextResponse.json({ error: 'Something went wrong sending your request. Please call us instead.' }, { status: 500 });
  }
}
