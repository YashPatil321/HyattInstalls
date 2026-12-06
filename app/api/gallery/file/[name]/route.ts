import { readLocalFile } from '@/lib/gallery';

/** Development only: serves photos uploaded while running without Supabase. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const file = await readLocalFile((await params).name);
  if (!file) return new Response('Not found', { status: 404 });
  return new Response(new Uint8Array(file.bytes), { headers: { 'Content-Type': file.type, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
