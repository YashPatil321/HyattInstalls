import { NextResponse } from 'next/server';
import { captchaMode, newChallenge } from '@/lib/captcha';

export const dynamic = 'force-dynamic';

/** A fresh bot check for the quote form. */
export function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  if (captchaMode() === 'turnstile') return NextResponse.json({ mode: 'turnstile', siteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY }, { headers });
  return NextResponse.json({ mode: 'math', ...newChallenge() }, { headers });
}
