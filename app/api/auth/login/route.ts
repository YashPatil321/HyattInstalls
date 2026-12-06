import { NextResponse } from 'next/server';
import { COOKIE, cookieOptions, dashboardPassword, safeEqual, signSession } from '@/lib/auth';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const expected = dashboardPassword();
  if (!expected) return NextResponse.json({ error: 'DASHBOARD_PASSWORD is not set on the server.' }, { status: 500 });
  const given = typeof body?.password === 'string' ? body.password : '';
  if (!given || !safeEqual(given, expected)) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Wrong password.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await signSession(), cookieOptions);
  return res;
}
