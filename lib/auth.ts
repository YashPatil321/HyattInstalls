import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

/**
 * One owner login for the dashboard: DASHBOARD_PASSWORD, kept in a signed
 * cookie for 30 days. Partner API calls (SolidHauz) use PARTNER_API_KEY instead.
 */

export const COOKIE = 'shr_session';
const DAYS = 30;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET is not set.');
  return new TextEncoder().encode(s || 'dev-only-secret-change-me');
}

export function dashboardPassword(): string | null {
  const p = process.env.DASHBOARD_PASSWORD;
  if (p) return p;
  return process.env.NODE_ENV === 'production' ? null : 'smarthome';
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function signSession() {
  return new SignJWT({ role: 'owner' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${DAYS}d`)
    .sign(secret());
}

export async function verifySessionToken(token: string | undefined) {
  if (!token) return false;
  try {
    await jwtVerify(token, secret());
    return true;
  } catch {
    return false;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: DAYS * 24 * 60 * 60,
};

export async function isOwner() {
  const jar = await cookies();
  return verifySessionToken(jar.get(COOKIE)?.value);
}

/** For API routes: null when signed in, else a 401 to return. */
export async function requireOwner(): Promise<NextResponse | null> {
  return (await isOwner()) ? null : NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
}

/** For the partner API: the request carries `Authorization: Bearer <PARTNER_API_KEY>`. */
export function isPartner(req: Request) {
  const key = process.env.PARTNER_API_KEY;
  if (!key) return false;
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  return !!token && safeEqual(token, key);
}
