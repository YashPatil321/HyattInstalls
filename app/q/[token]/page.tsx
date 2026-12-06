import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { addEvent, getLead, getQuoteByToken, updateQuote } from '@/lib/store';
import { BUSINESS, DEFAULT_TERMS } from '@/lib/catalog';
import QuoteDocument from '@/components/quote/QuoteDocument';
import QuoteDecision from '@/components/quote/QuoteDecision';
import { Logo } from '@/components/site/Flame';
import Embers from '@/components/site/Embers';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Your quote', robots: { index: false, follow: false } };

export default async function CustomerQuote({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  let quote = await getQuoteByToken(token);
  if (!quote || quote.status === 'draft') notFound();
  const lead = await getLead(quote.lead_id);
  if (!lead) notFound();

  // First open: mark it viewed so the dashboard shows it.
  if (quote.status === 'sent') {
    quote = (await updateQuote(quote.id, { status: 'viewed', viewed_at: new Date().toISOString() })) ?? quote;
    await addEvent(lead.id, 'quote', `${lead.name} opened ${quote.number}`, 'customer');
  }
  const expired = !!quote.valid_until && new Date(quote.valid_until).getTime() < Date.now() - 86_400_000;

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="no-print absolute inset-x-0 top-0 -z-10 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(255,138,61,0.18),transparent_65%)]" />
      <Embers className="no-print absolute inset-x-0 top-0 h-[360px] w-full" density={0.5} intensity={0.6} />
      <div className="relative mx-auto max-w-3xl px-4 py-10 sm:py-14">
        <div className="no-print mb-8 flex items-center justify-between">
          <Logo />
          {BUSINESS.phone && <a href={`tel:${BUSINESS.phone.replace(/[^\d+]/g, '')}`} className="text-[14px] text-ink-2 hover:text-ink">{BUSINESS.phone}</a>}
        </div>
        <QuoteDocument quote={{ ...quote, terms: quote.terms || DEFAULT_TERMS }} lead={lead} />
        <div className="no-print mt-6">
          <QuoteDecision token={token} status={quote.status} acceptedName={quote.accepted_name} acceptedAt={quote.accepted_at} expired={expired} />
        </div>
      </div>
    </div>
  );
}
