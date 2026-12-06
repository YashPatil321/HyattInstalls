import 'server-only';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { supabase } from './store';

/**
 * The owner's photo gallery. With Supabase: files in the public "gallery"
 * bucket, rows in gallery_photos. On a dev machine: files and a JSON index in
 * .data/, served through /api/gallery/file/[name].
 */

export interface Photo {
  id: string;
  path: string;
  url: string;
  width: number | null;
  height: number | null;
  caption: string | null;
  service: string | null;
  featured: boolean;
  sort: number;
  created_at: string;
}

export type PhotoPatch = Partial<Pick<Photo, 'caption' | 'service' | 'featured' | 'sort'>>;

const BUCKET = 'gallery';
const DIR = path.join(process.cwd(), '.data', 'uploads');
const INDEX = path.join(process.cwd(), '.data', 'gallery.json');
export const MAX_BYTES = 4 * 1024 * 1024;
export const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

const order = (a: Photo, b: Photo) => a.sort - b.sort || b.created_at.localeCompare(a.created_at);

async function readIndex(): Promise<Photo[]> {
  try {
    return JSON.parse(await fs.readFile(INDEX, 'utf8'));
  } catch {
    return [];
  }
}
async function writeIndex(photos: Photo[]) {
  await fs.mkdir(path.dirname(INDEX), { recursive: true });
  await fs.writeFile(INDEX, JSON.stringify(photos, null, 2));
}

export async function listPhotos(): Promise<Photo[]> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from('gallery_photos').select('*').order('sort').order('created_at', { ascending: false }).limit(500);
    if (error) throw new Error(error.message);
    return data as Photo[];
  }
  return (await readIndex()).sort(order);
}

/** For public pages: never let a gallery problem take the page down. */
export async function listPhotosSafe(): Promise<Photo[]> {
  try {
    return await listPhotos();
  } catch {
    return [];
  }
}

export async function addPhoto(file: { bytes: Buffer; type: string }, meta: { width: number | null; height: number | null; caption: string | null; service: string | null }): Promise<Photo> {
  const ext = TYPES[file.type];
  if (!ext) throw new Error('Use a JPG, PNG, WebP or AVIF image.');
  if (file.bytes.length > MAX_BYTES) throw new Error('That image is too large.');
  const id = randomUUID();
  const name = `${id}.${ext}`;
  const existing = await listPhotos();
  const sort = existing.length ? Math.min(...existing.map((p) => p.sort)) - 1 : 0;
  const base = { id, width: meta.width, height: meta.height, caption: meta.caption, service: meta.service, featured: false, sort, created_at: new Date().toISOString() };

  const db = supabase();
  if (db) {
    const up = await db.storage.from(BUCKET).upload(name, file.bytes, { contentType: file.type, cacheControl: '31536000', upsert: false });
    if (up.error) throw new Error(up.error.message);
    const url = db.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
    const { data, error } = await db.from('gallery_photos').insert({ ...base, path: name, url }).select().single();
    if (error) {
      await db.storage.from(BUCKET).remove([name]);
      throw new Error(error.message);
    }
    return data as Photo;
  }

  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(path.join(DIR, name), file.bytes);
  const photo: Photo = { ...base, path: name, url: `/api/gallery/file/${name}` };
  await writeIndex([...(await readIndex()), photo]);
  return photo;
}

export async function updatePhoto(id: string, patch: PhotoPatch): Promise<Photo | null> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from('gallery_photos').update(patch).eq('id', id).select().maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Photo) ?? null;
  }
  const all = await readIndex();
  const p = all.find((x) => x.id === id);
  if (!p) return null;
  Object.assign(p, patch);
  await writeIndex(all);
  return p;
}

export async function deletePhoto(id: string): Promise<boolean> {
  const db = supabase();
  if (db) {
    const { data, error } = await db.from('gallery_photos').delete().eq('id', id).select('path').maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return false;
    await db.storage.from(BUCKET).remove([data.path]);
    return true;
  }
  const all = await readIndex();
  const p = all.find((x) => x.id === id);
  if (!p) return false;
  await writeIndex(all.filter((x) => x.id !== id));
  await fs.rm(path.join(DIR, p.path), { force: true });
  return true;
}

/** Dev only: read an uploaded file back. Names are our own uuid.ext. */
export async function readLocalFile(name: string): Promise<{ bytes: Buffer; type: string } | null> {
  const m = /^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.exec(name);
  if (!m) return null;
  try {
    const bytes = await fs.readFile(path.join(DIR, name));
    const type = Object.keys(TYPES).find((t) => TYPES[t] === m[1])!;
    return { bytes, type };
  } catch {
    return null;
  }
}

/** The first photo tagged with a service, for that service's card and page. */
export const photoFor = (photos: Photo[], service: string) => photos.find((p) => p.service === service) ?? null;
