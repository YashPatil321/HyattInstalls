import { BUSINESS, money, quoteTotals, type Lead, type Quote } from '@/lib/catalog';
import { FlameMark } from '@/components/site/Flame';

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Los_Angeles' }) : '—');

/** The quote itself, the same on the customer page, the dashboard preview and paper. */
export default function QuoteDocument({ quote, lead }: { quote: Quote; lead: Pick<Lead, 'name' | 'email' | 'phone' | 'address' | 'zip'> }) {
  const t = quoteTotals(quote);
  return (
    <article className="overflow-hidden rounded-3xl border border-line bg-white shadow-[0_40px_100px_-60px_rgba(60,30,10,0.5)] print:rounded-none print:border-0 print:shadow-none">
      <div className="h-1.5 bg-fire" />
      <div className="p-6 sm:p-10">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <FlameMark className="h-6 w-6" />
              <span className="text-[16px] font-semibold tracking-[-0.02em]">{BUSINESS.name}</span>
            </div>
            <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">
              {BUSINESS.area}
              {BUSINESS.phone && <><br />{BUSINESS.phone}</>}
              {BUSINESS.email && <><br />{BUSINESS.email}</>}
              {BUSINESS.license && <><br />Lic. #{BUSINESS.license}</>}
            </p>
          </div>
          <div className="text-right">
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-ink-3">Quote</p>
            <p className="mt-1 text-[22px] font-semibold tracking-[-0.02em]">{quote.number}</p>
            <p className="mt-1 text-[12.5px] text-ink-3">Issued {date(quote.sent_at || quote.created_at)}</p>
            {quote.valid_until && <p className="text-[12.5px] text-ink-3">Valid until {date(quote.valid_until)}</p>}
          </div>
        </header>

        <div className="mt-8 grid gap-6 rounded-2xl bg-paper p-5 sm:grid-cols-2">
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-3">Prepared for</p>
            <p className="mt-1.5 text-[15px] font-medium">{lead.name}</p>
            <p className="text-[13px] leading-relaxed text-ink-2">
              {[lead.address, lead.zip].filter(Boolean).join(' ')}
              {lead.email && <><br />{lead.email}</>}
              {lead.phone && <><br />{lead.phone}</>}
            </p>
          </div>
          <div>
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-3">Project</p>
            <p className="mt-1.5 text-[15px] font-medium">{quote.title}</p>
          </div>
        </div>

        <table className="mt-8 w-full text-[14px]">
          <thead>
            <tr className="border-b border-line text-left text-[11.5px] uppercase tracking-[0.12em] text-ink-3">
              <th className="pb-3 font-medium">Description</th>
              <th className="w-16 pb-3 text-right font-medium">Qty</th>
              <th className="hidden w-28 pb-3 text-right font-medium sm:table-cell">Price</th>
              <th className="w-28 pb-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {quote.items.map((i, n) => (
              <tr key={n} className="border-b border-line/70 align-top">
                <td className="whitespace-pre-wrap py-3.5 pr-4">{i.description}</td>
                <td className="py-3.5 text-right tabular-nums text-ink-2">{i.qty}</td>
                <td className="hidden py-3.5 text-right tabular-nums text-ink-2 sm:table-cell">{money(i.unit_cents, { exact: true })}</td>
                <td className="py-3.5 text-right tabular-nums">{money(Math.round(i.qty * i.unit_cents), { exact: true })}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <dl className="w-full max-w-xs space-y-2 text-[14px]">
            <div className="flex justify-between text-ink-2"><dt>Subtotal</dt><dd className="tabular-nums">{money(t.subtotal, { exact: true })}</dd></div>
            {quote.tax_bps > 0 && <div className="flex justify-between text-ink-2"><dt>Tax ({(quote.tax_bps / 100).toFixed(2)}%)</dt><dd className="tabular-nums">{money(t.tax, { exact: true })}</dd></div>}
            <div className="flex justify-between border-t border-line pt-3 text-[18px] font-semibold"><dt>Total</dt><dd className="tabular-nums">{money(t.total, { exact: true })}</dd></div>
            {t.deposit > 0 && (
              <div className="flex justify-between rounded-xl bg-[#fff4ec] px-3 py-2 text-[13.5px] text-[#b2410f]">
                <dt>{quote.deposit_pct}% deposit to book</dt><dd className="tabular-nums font-medium">{money(t.deposit, { exact: true })}</dd>
              </div>
            )}
          </dl>
        </div>

        {quote.notes && (
          <section className="mt-8">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-3">Notes</p>
            <p className="mt-2 whitespace-pre-wrap text-[14px] leading-relaxed text-ink-2">{quote.notes}</p>
          </section>
        )}
        {quote.terms && (
          <section className="mt-6">
            <p className="text-[11.5px] font-medium uppercase tracking-[0.14em] text-ink-3">Terms</p>
            <p className="mt-2 whitespace-pre-wrap text-[12.5px] leading-relaxed text-ink-3">{quote.terms}</p>
          </section>
        )}
        {quote.status === 'accepted' && (
          <p className="mt-8 border-t border-line pt-5 text-[13px] text-ink-2">
            Accepted by <span className="font-medium text-ink">{quote.accepted_name}</span> on {date(quote.accepted_at)}.
          </p>
        )}
      </div>
    </article>
  );
}
