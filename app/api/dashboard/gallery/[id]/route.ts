import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireOwner } from '@/lib/auth';
import { deletePhoto, updatePhoto, type PhotoPatch } from '@/lib/gallery';
import { serviceByKey } from '@/lib/catalog';
import { clip } from '@/lib/validate';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Bad request.' }, { status: 400 });
  const patch: PhotoPatch = {};
  if ('caption' in body) patch.caption = clip(body.caption, 160);
  if ('service' in body) patch.service = serviceByKey(body.service) ? body.service : null;
  if ('featured' in body) patch.featured = !!body.featured;
  if ('sort' in body && Number.isInteger(body.sort)) patch.sort = body.sort;
  const photo = await updatePhoto((await params).id, patch);
  if (!photo) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ photo });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireOwner();
  if (denied) return denied;
  const ok = await deletePhoto((await params).id);
  if (!ok) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  revalidatePath('/', 'layout');
  return NextResponse.json({ ok: true });
}
