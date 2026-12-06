import 'server-only';
import { Resend } from 'resend';
import { BUSINESS, money, quoteTotals, serviceLabel, stageLabel, type Lead, type Quote } from './catalog';

/**
 * Email (Resend, optional) and the SolidHauz sync. Every function here is
 * best-effort: a failure is logged and never breaks the request that called it.
 */

const resendKey = () => process.env.RESEND_API_KEY;
const from = () => process.env.EMAIL_FROM || `${BUSINESS.name} <onboarding@resend.dev>`;
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const emailConfigured = () => !!resendKey();

const esc = (s: string | null | undefined) =>
  (s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function shell(title: string, inner: string) {
  return `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;color:#1a1714">
  <div style="max-width:560px;margin:0 auto;padding:32px 20px">
    <div style="font-weight:700;font-size:18px;letter-spacing:-0.01em">${esc(BUSINESS.name)}<span style="color:#f05a1a">.</span></div>
    <div style="margin-top:18px;background:#fff;border:1px solid #ece6dd;border-radius:16px;padding:28px">
      <h1 style="margin:0 0 14px;font-size:20px;line-height:1.3">${esc(title)}</h1>
      ${inner}
    </div>
    <p style="font-size:12px;color:#8a8178;margin-top:18px">${esc(BUSINESS.name)} · ${esc(BUSINESS.area)}${BUSINESS.phone ? ` · ${esc(BUSINESS.phone)}` : ''}</p>
  </div></body></html>`;
}

const button = (href: string, label: string) =>
  `<a href="${href}" style="display:inline-block;margin-top:18px;background:linear-gradient(135deg,#f05a1a,#ff8a3d);color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:999px">${esc(label)}</a>`;

async function send(to: string | string[], subject: string, html: string, replyTo?: string | null) {
  const key = resendKey();
  if (!key) return { sent: false as const, reason: 'Email is not set up (RESEND_API_KEY).' };
  try {
    const r = await new Resend(key).emails.send({ from: from(), to, subject, html, ...(replyTo ? { replyTo } : {}) });
    if (r.error) return { sent: false as const, reason: r.error.message };
    return { sent: true as const };
  } catch (e: any) {
    return { sent: false as const, reason: e?.message || 'Email failed.' };
  }
}

/** Tell the owner a new lead arrived. */
export async function notifyNewLead(lead: Lead) {
  const to = process.env.NOTIFY_EMAIL || BUSINESS.email;
  if (!to) return;
  const rows = [
    ['Service', serviceLabel(lead.service)],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Address', [lead.address, lead.zip].filter(Boolean).join(' ')],
    ['Timeline', lead.timeline],
  ].filter(([, v]) => v);
  const html = shell(`New lead: ${lead.name}`, `
    <p style="margin:0 0 12px;color:#6b625a">${lead.source === 'solidhauz' ? 'Sent over by SolidHauz.' : 'From your website.'}</p>
    <table style="font-size:14px;border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#8a8178">${k}</td><td>${esc(v)}</td></tr>`).join('')}</table>
    ${lead.message ? `<p style="white-space:pre-wrap;background:#faf7f2;border-radius:10px;padding:12px;font-size:14px">${esc(lead.message)}</p>` : ''}
    ${lead.external_note ? `<p style="font-size:14px"><b>Note from SolidHauz:</b> ${esc(lead.external_note)}</p>` : ''}
    ${button(`${siteUrl()}/dashboard?lead=${lead.id}`, 'Open in dashboard')}`);
  const r = await send(to, `New lead — ${lead.name} (${serviceLabel(lead.service)})`, html, lead.email);
  if (!r.sent) console.warn('[notify] new lead email:', r.reason);
}

/** Email the customer their quote link. */
export async function emailQuote(q: Quote, lead: Lead, message?: string | null) {
  if (!lead.email) return { sent: false as const, reason: 'This lead has no email address.' };
  const t = quoteTotals(q);
  const link = `${siteUrl()}/q/${q.token}`;
  const html = shell(`Your quote from ${BUSINESS.name}`, `
    <p style="margin:0 0 10px">Hi ${esc(lead.name.split(' ')[0])},</p>
    <p style="margin:0 0 10px;white-space:pre-wrap">${esc(message || `Thanks for having us out. Here's your quote for ${q.title.toLowerCase()}. You can review it and accept it online, and we'll lock in your date.`)}</p>
    <div style="margin-top:16px;border:1px solid #ece6dd;border-radius:12px;padding:14px 16px">
      <div style="font-size:12px;color:#8a8178;text-transform:uppercase;letter-spacing:.08em">${esc(q.number)} · ${esc(q.title)}</div>
      <div style="font-size:26px;font-weight:700;margin-top:4px">${money(t.total, { exact: true })}</div>
      ${t.deposit ? `<div style="font-size:13px;color:#6b625a">${q.deposit_pct}% deposit to book: ${money(t.deposit, { exact: true })}</div>` : ''}
    </div>
    ${button(link, 'View & accept quote')}`);
  return send(lead.email, `Your quote ${q.number} — ${BUSINESS.name}`, html, process.env.NOTIFY_EMAIL || BUSINESS.email || null);
}

/** Tell the owner a customer accepted or declined. */
export async function notifyQuoteDecision(q: Quote, lead: Lead) {
  const to = process.env.NOTIFY_EMAIL || BUSINESS.email;
  if (!to) return;
  const accepted = q.status === 'accepted';
  const html = shell(`${lead.name} ${accepted ? 'accepted' : 'declined'} ${q.number}`, `
    <p style="margin:0">${accepted ? `Signed by <b>${esc(q.accepted_name)}</b>. Total ${money(quoteTotals(q).total, { exact: true })}. The lead moved to Scheduled. Set the install date next.` : `Reason: ${esc(q.decline_reason || 'none given')}`}</p>
    ${button(`${siteUrl()}/dashboard?lead=${lead.id}`, 'Open lead')}`);
  const r = await send(to, `${accepted ? '✅ Accepted' : 'Declined'}: ${q.number} — ${lead.name}`, html);
  if (!r.sent) console.warn('[notify] quote decision email:', r.reason);
}

/**
 * Keep SolidHauz posted on a lead they sent: stage moves, quotes, scheduling.
 * POST SOLIDHAUZ_WEBHOOK_URL with the shared PARTNER_API_KEY.
 */
export async function syncToSolidhauz(lead: Lead, event: string, detail?: string | null) {
  const url = process.env.SOLIDHAUZ_WEBHOOK_URL;
  const key = process.env.PARTNER_API_KEY;
  if (lead.source !== 'solidhauz' || !lead.external_id || !url || !key) return;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        partner: 'smarthome-residential',
        external_id: lead.external_id,
        installer_lead_id: lead.id,
        event,
        stage: lead.stage,
        stage_label: stageLabel(lead.stage),
        value_cents: lead.value_cents,
        scheduled_at: lead.scheduled_at,
        detail: detail ?? null,
        at: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.warn('[sync] SolidHauz answered', res.status);
  } catch (e: any) {
    console.warn('[sync] SolidHauz unreachable:', e?.message);
  }
}
