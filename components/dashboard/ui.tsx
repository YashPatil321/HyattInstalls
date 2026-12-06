import type { ReactNode } from 'react';
import type { QuoteStatus, Source, Stage } from '@/lib/catalog';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

export const STAGE_TONE: Record<Stage, string> = {
  new: 'bg-[#fff1e8] text-[#c2410c] ring-[#fed7c3]',
  contacted: 'bg-sky-50 text-sky-700 ring-sky-200',
  site_visit: 'bg-violet-50 text-violet-700 ring-violet-200',
  quoted: 'bg-amber-50 text-amber-700 ring-amber-200',
  scheduled: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  completed: 'bg-stone-100 text-stone-700 ring-stone-200',
  lost: 'bg-stone-50 text-stone-400 ring-stone-200',
};

export const STAGE_DOT: Record<Stage, string> = {
  new: 'bg-ember',
  contacted: 'bg-sky-500',
  site_visit: 'bg-violet-500',
  quoted: 'bg-amber-500',
  scheduled: 'bg-emerald-500',
  completed: 'bg-stone-500',
  lost: 'bg-stone-300',
};

export const QUOTE_TONE: Record<QuoteStatus, string> = {
  draft: 'bg-stone-100 text-stone-600',
  sent: 'bg-sky-50 text-sky-700',
  viewed: 'bg-violet-50 text-violet-700',
  accepted: 'bg-emerald-50 text-emerald-700',
  declined: 'bg-red-50 text-red-600',
};

export function SourceChip({ source }: { source: Source }) {
  if (source === 'solidhauz')
    return <span className="inline-flex items-center gap-1 rounded-full bg-coal px-2 py-0.5 text-[11px] font-medium text-white"><span className="h-1.5 w-1.5 rounded-full bg-ember-2" />SolidHauz</span>;
  if (source === 'website') return <span className="rounded-full bg-[#fff1e8] px-2 py-0.5 text-[11px] font-medium text-[#c2410c]">Website</span>;
  return <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">Added</span>;
}

export function Button({ children, variant = 'ghost', className, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'fire' | 'dark' | 'ghost' | 'danger' }) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[13.5px] font-medium transition-all disabled:cursor-not-allowed disabled:opacity-60',
        variant === 'fire' && 'bg-fire text-white shadow-[0_10px_24px_-12px_rgba(240,90,26,0.8)] hover:-translate-y-px',
        variant === 'dark' && 'bg-ink text-white hover:bg-black',
        variant === 'ghost' && 'border border-line bg-white text-ink-2 hover:border-ink/25 hover:text-ink',
        variant === 'danger' && 'border border-red-200 bg-white text-red-600 hover:bg-red-50',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[12px] font-medium text-ink-3">{label}</span>
      {children}
    </label>
  );
}

export const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const when = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

/** `<input type="datetime-local">` value for an ISO time, in the browser's zone. */
export const toLocalInput = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
