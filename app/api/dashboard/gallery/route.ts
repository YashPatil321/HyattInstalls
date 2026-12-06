import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireOwner } from '@/lib/auth';
import { addPhoto, listPhotos, MAX_BYTES, TYPES } from '@/lib/gallery';
import { serviceByKey } from '@/lib/catalog';
import { clip } from '@/lib/validate';

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  return NextResponse.json({ photos: await listPhotos() });
}

/** Upload one photo (multipart: file, caption?, service?, width?, height?). The browser shrinks it first. */
export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return NextResponse.json({ error: 'No image attached.' }, { status: 400 });
  if (!TYPES[file.type]) return NextResponse.json({ error: 'Use a JPG, PNG, WebP or AVIF image.' }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: 'That image is too large (4 MB max after resizing).' }, { status: 413 });
  const num = (v: FormDataEntryValue | null | undefined) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
  };
  const service = String(form?.get('service') ?? '');
  try {
    const photo = await addPhoto(
      { bytes: Buffer.from(await file.arrayBuffer()), type: file.type },
      {
        width: num(form?.get('width')),
        height: num(form?.get('height')),
        caption: clip(form?.get('caption'), 160),
        service: serviceByKey(service) ? service : null,
      },
    );
    revalidatePath('/', 'layout');
    return NextResponse.json({ photo });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Upload failed.' }, { status: 500 });
  }
}
