import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ExternalLink } from 'lucide-react';
import { isOwner } from '@/lib/auth';
import { Logo } from '@/components/site/Brand';
import GalleryManager from '@/components/dashboard/GalleryManager';

export const dynamic = 'force-dynamic';

export default async function GalleryPage() {
  if (!(await isOwner())) redirect('/dashboard/login');
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="shrink-0"><Logo /></Link>
          <nav className="ml-2 flex items-center gap-1 rounded-full bg-bone p-1">
            <Link href="/dashboard" className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-ink-2 hover:text-ink">Pipeline</Link>
            <Link href="/dashboard?tab=quotes" className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-ink-2 hover:text-ink">Quotes</Link>
            <span className="rounded-full bg-white px-3.5 py-1.5 text-[13px] font-medium text-ink shadow-sm">Gallery</span>
          </nav>
          <Link href="/gallery" target="_blank" className="ml-auto hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-ink-2 hover:text-ink sm:inline-flex">
            View gallery <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-8 sm:px-6">
        <GalleryManager />
      </main>
    </div>
  );
}
