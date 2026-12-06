import Image from 'next/image';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { listPhotosSafe } from '@/lib/gallery';
import { BUSINESS, SERVICES, serviceByKey } from '@/lib/catalog';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Our work', description: `Kitchens, cabinets, vanities, tile and built-ins installed by ${BUSINESS.name}.` };

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const all = await listPhotosSafe();
  const filter = serviceByKey((await searchParams).service)?.key ?? null;
  const photos = filter ? all.filter((p) => p.service === filter) : all;
  const used = SERVICES.filter((s) => all.some((p) => p.service === s.key));

  return (
    <section className="pb-24">
      <div className="mx-auto max-w-6xl px-5 pt-14 sm:px-8 sm:pt-20">
        <p className="text-[13px] font-medium text-ember">Our work</p>
        <h1 className="mt-3 font-serif text-[48px] leading-[1.02] sm:text-[64px]">Jobs we've finished.</h1>

        {used.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            <Chip href="/gallery" active={!filter}>All</Chip>
            {used.map((s) => <Chip key={s.key} href={`/gallery?service=${s.key}`} active={filter === s.key}>{s.short}</Chip>)}
          </div>
        )}

        {photos.length === 0 ? (
          <div className="mt-12 rounded-[24px] border border-line bg-white px-6 py-16 text-center">
            <p className="font-serif text-[28px]">Photos are on the way.</p>
            <p className="mx-auto mt-2 max-w-sm text-[15px] text-ink-2">We're adding pictures of recent jobs. In the meantime, ask us for examples of work like yours.</p>
            <Link href="/#quote" className="bg-fire mt-6 inline-flex items-center gap-2 rounded-full px-5 py-3 text-[14.5px] font-medium text-white">Get a quote <ArrowRight className="h-4 w-4" /></Link>
          </div>
        ) : (
          <div className="mt-10 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4">
            {photos.map((p, i) => (
              <figure key={p.id} className="break-inside-avoid overflow-hidden rounded-[18px] bg-bone">
                <Image
                  src={p.url}
                  alt={p.caption || serviceByKey(p.service)?.title || 'A finished job'}
                  width={p.width ?? 1200}
                  height={p.height ?? 900}
                  priority={i < 3}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="h-auto w-full"
                />
                {(p.caption || p.service) && (
                  <figcaption className="px-4 py-3 text-[13.5px] text-ink-2">
                    {p.caption}
                    {p.caption && p.service ? <span className="text-ink-3"> · </span> : null}
                    {p.service && <span className="text-ink-3">{serviceByKey(p.service)?.title}</span>}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href} className={`rounded-full border px-3.5 py-1.5 text-[13.5px] transition-colors ${active ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink-2 hover:border-ink/30'}`}>
      {children}
    </Link>
  );
}
