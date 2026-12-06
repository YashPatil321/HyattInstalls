'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Star, Trash2 } from 'lucide-react';
import { SERVICES } from '@/lib/catalog';
import { Button, cx } from './ui';

interface Photo {
  id: string;
  url: string;
  caption: string | null;
  service: string | null;
  featured: boolean;
  sort: number;
}

const MAX_EDGE = 2400;

/** Shrink a phone photo in the browser so uploads stay small and fast. */
async function prepare(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error(`${file.name}: this browser can't read that image. Try a JPG or PNG.`);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', 0.85));
  const out = blob?.type === 'image/webp' ? blob : await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85));
  if (!out) throw new Error(`${file.name}: could not process this image.`);
  return { blob: out, width, height };
}

export default function GalleryManager() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState('');
  const [service, setService] = useState('');
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    const res = await fetch('/api/dashboard/gallery');
    const body = await res.json().catch(() => ({}));
    if (res.ok) setPhotos(body.photos);
    else setError(body.error || 'Could not load the gallery.');
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  async function upload(files: File[]) {
    const images = files.filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name));
    if (!images.length) return;
    setError('');
    setUploading({ done: 0, total: images.length });
    const failed: string[] = [];
    for (const [i, f] of images.entries()) {
      try {
        const { blob, width, height } = await prepare(f);
        const form = new FormData();
        form.append('file', blob, f.name.replace(/\.[^.]+$/, '') + (blob.type === 'image/webp' ? '.webp' : '.jpg'));
        form.append('width', String(width));
        form.append('height', String(height));
        if (service) form.append('service', service);
        const res = await fetch('/api/dashboard/gallery', { method: 'POST', body: form });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(`${f.name}: ${body.error || 'upload failed'}`);
        setPhotos((p) => [body.photo, ...p]);
      } catch (e: any) {
        failed.push(e.message);
      }
      setUploading({ done: i + 1, total: images.length });
    }
    setUploading(null);
    if (failed.length) setError(failed.join(' · '));
  }

  async function patch(id: string, change: Partial<Photo>) {
    setPhotos((all) => all.map((p) => (p.id === id ? { ...p, ...change } : p)));
    const res = await fetch(`/api/dashboard/gallery/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(change) });
    if (!res.ok) {
      setError('Could not save that change.');
      load();
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this photo from the site?')) return;
    setPhotos((all) => all.filter((p) => p.id !== id));
    const res = await fetch(`/api/dashboard/gallery/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      setError('Could not delete that photo.');
      load();
    }
  }

  /** Swap with a neighbour, then renumber everything so the order is stable. */
  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= photos.length) return;
    const next = [...photos];
    [next[index], next[j]] = [next[j], next[index]];
    const renumbered = next.map((p, i) => ({ ...p, sort: i }));
    setPhotos(renumbered);
    await Promise.all(
      renumbered.filter((p, i) => photos.find((o) => o.id === p.id)?.sort !== i).map((p) =>
        fetch(`/api/dashboard/gallery/${p.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sort: p.sort }) }),
      ),
    );
  }

  const featuredCount = photos.filter((p) => p.featured).length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[34px] leading-tight">Gallery</h1>
          <p className="mt-1 max-w-xl text-[14px] text-ink-2">
            Photos of your work. They show on the site's gallery page, and a photo tagged with a service becomes that service's picture. Star a photo to use it at the top of the home page.
          </p>
        </div>
        <p className="text-[13px] text-ink-3">{photos.length} photo{photos.length === 1 ? '' : 's'} · {featuredCount} starred</p>
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(Array.from(e.dataTransfer.files)); }}
        className={cx('mt-6 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors', drag ? 'border-ember bg-[#fff5ee]' : 'border-line bg-white')}
      >
        {uploading ? (
          <p className="flex items-center gap-2 text-[14px] text-ink-2"><Loader2 className="h-4 w-4 animate-spin" /> Uploading {uploading.done + 1 > uploading.total ? uploading.total : uploading.done + 1} of {uploading.total}…</p>
        ) : (
          <>
            <ImagePlus className="h-7 w-7 text-ink-3" strokeWidth={1.5} />
            <p className="text-[14.5px]">Drag photos here, or</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="fire" onClick={() => input.current?.click()}>Choose photos</Button>
              <select value={service} onChange={(e) => setService(e.target.value)} className="rounded-full border border-line bg-white px-3 py-2 text-[13px] text-ink-2">
                <option value="">No service tag</option>
                {SERVICES.map((s) => <option key={s.key} value={s.key}>Tag: {s.title}</option>)}
              </select>
            </div>
            <p className="text-[12px] text-ink-3">JPG, PNG or WebP. Big phone photos are resized automatically.</p>
          </>
        )}
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => { upload(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
      </div>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[13.5px] text-red-700">{error}</p>}

      {loading ? (
        <p className="mt-10 flex items-center gap-2 text-[14px] text-ink-3"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>
      ) : photos.length === 0 ? (
        <p className="mt-10 text-center text-[14px] text-ink-3">No photos yet. Until you add some, the site uses cabinet renders and hides the gallery.</p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((p, i) => (
            <li key={p.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="relative aspect-[4/3] bg-bone">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.url} alt={p.caption ?? ''} className="h-full w-full object-cover" loading="lazy" />
                <button
                  onClick={() => patch(p.id, { featured: !p.featured })}
                  title={p.featured ? 'Starred: shown at the top of the home page' : 'Star to show at the top of the home page'}
                  className={cx('absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full backdrop-blur', p.featured ? 'bg-ember text-white' : 'bg-white/85 text-ink-2 hover:text-ember')}
                >
                  <Star className="h-4 w-4" fill={p.featured ? 'currentColor' : 'none'} />
                </button>
              </div>
              <div className="space-y-2 p-3">
                <input
                  defaultValue={p.caption ?? ''}
                  onBlur={(e) => e.target.value !== (p.caption ?? '') && patch(p.id, { caption: e.target.value })}
                  placeholder="Caption (optional)"
                  className="w-full rounded-lg border border-line px-2.5 py-1.5 text-[13px] outline-none focus:border-ember/50"
                />
                <select
                  value={p.service ?? ''}
                  onChange={(e) => patch(p.id, { service: e.target.value || null })}
                  className="w-full rounded-lg border border-line bg-white px-2 py-1.5 text-[13px] text-ink-2"
                >
                  <option value="">No service</option>
                  {SERVICES.map((s) => <option key={s.key} value={s.key}>{s.title}</option>)}
                </select>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex gap-1">
                    <button onClick={() => move(i, -1)} disabled={i === 0} className="rounded-full p-1.5 text-ink-3 hover:bg-bone hover:text-ink disabled:opacity-30" title="Move earlier"><ArrowLeft className="h-4 w-4" /></button>
                    <button onClick={() => move(i, 1)} disabled={i === photos.length - 1} className="rounded-full p-1.5 text-ink-3 hover:bg-bone hover:text-ink disabled:opacity-30" title="Move later"><ArrowRight className="h-4 w-4" /></button>
                  </div>
                  <button onClick={() => remove(p.id)} className="rounded-full p-1.5 text-ink-3 hover:bg-red-50 hover:text-red-600" title="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
