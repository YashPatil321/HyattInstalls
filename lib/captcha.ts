import 'server-only';
import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Bot check for the public quote form.
 *
 * With NEXT_PUBLIC_TURNSTILE_SITE_KEY + TURNSTILE_SECRET_KEY set, Cloudflare
 * Turnstile does the work. Otherwise a small math question: the answer is never
 * sent to the browser, only an HMAC of it with an expiry, so it can't be read
 * off the page, and each challenge can be used once.
 */

const TTL_MS = 30 * 60_000;
const used = new Map<string, number>();

function secret() {
  return process.env.CAPTCHA_SECRET || process.env.SESSION_SECRET || process.env.PARTNER_API_KEY || 'dev-only-captcha-secret';
}
const sign = (answer: string, exp: number, nonce: string) => createHmac('sha256', secret()).update(`${answer}|${exp}|${nonce}`).digest('base64url');

export function captchaMode(): 'turnstile' | 'math' {
  return process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY ? 'turnstile' : 'math';
}

export function newChallenge() {
  const a = randomInt(2, 10);
  const b = randomInt(2, 10);
  const exp = Date.now() + TTL_MS;
  const nonce = randomBytes(9).toString('base64url');
  const token = Buffer.from(JSON.stringify({ exp, nonce, h: sign(String(a + b), exp, nonce) })).toString('base64url');
  return { question: `${a} + ${b}`, token };
}

function verifyMath(token: unknown, answer: unknown): boolean {
  if (typeof token !== 'string' || (typeof answer !== 'string' && typeof answer !== 'number')) return false;
  let t: { exp: number; nonce: string; h: string };
  try {
    t = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'));
  } catch {
    return false;
  }
  if (!t || typeof t.exp !== 'number' || typeof t.nonce !== 'string' || typeof t.h !== 'string') return false;
  const now = Date.now();
  if (t.exp < now || used.has(t.nonce)) return false;
  const want = Buffer.from(sign(String(answer).trim(), t.exp, t.nonce));
  const got = Buffer.from(t.h);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return false;
  used.set(t.nonce, t.exp);
  for (const [n, e] of used) if (e < now) used.delete(n);
  return true;
}

async function verifyTurnstile(token: unknown, ip: string): Promise<boolean> {
  if (typeof token !== 'string' || !token) return false;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token, ...(ip !== 'local' ? { remoteip: ip } : {}) }),
    });
    const body = await res.json();
    return !!body.success;
  } catch {
    return false;
  }
}

export async function verifyCaptcha(input: unknown, ip: string): Promise<boolean> {
  const c = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  return captchaMode() === 'turnstile' ? verifyTurnstile(c.turnstile, ip) : verifyMath(c.token, c.answer);
}
