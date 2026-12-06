import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { isOwner } from '@/lib/auth';
import { getLead, getQuote } from '@/lib/store';
import { DEFAULT_TERMS } from '@/lib/catalog';
import QuoteDocument from '@/components/quote/QuoteDocument';
import PrintButton from '@/components/dashboard/PrintButton';

export const dynamic = 'force-dynamic';

/** The owner's preview of a quote (drafts included), ready to print. */
export default async function QuotePreview({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isOwner())) redirect('/dashboard/login');
  const { id } = await params;
  const quote = await getQuote(id);
  if (!quote) notFound();
  const lead = await getLead(quote.lead_id);
  if (!lead) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print mb-5 flex items-center justify-between">
        <Link href={`/dashboard?lead=${lead.id}`} className="text-[14px] text-ink-2 hover:text-ink">← Back to {lead.name}</Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-bone px-3 py-1 text-[12.5px] capitalize text-ink-2">{quote.status}</span>
          <PrintButton />
        </div>
      </div>
      <QuoteDocument quote={{ ...quote, terms: quote.terms || DEFAULT_TERMS }} lead={lead} />
    </div>
  );
}
