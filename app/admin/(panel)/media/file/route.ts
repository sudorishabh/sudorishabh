import { isAdmin } from '@/lib/admin/session';
import { readFileBytes, StoreError } from '@/lib/admin/store';

const TYPES: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };

/** Serves an image straight from the store, so previews work before the next deploy. */
export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response('Unauthorized', { status: 401 });
  const path = new URL(req.url).searchParams.get('path') ?? '';
  const type = TYPES[path.split('.').pop()?.toLowerCase() ?? ''];
  if (!type) return new Response('Not found', { status: 404 });
  try {
    const bytes = await readFileBytes(path);
    if (!bytes) return new Response('Not found', { status: 404 });
    return new Response(new Uint8Array(bytes), {
      headers: { 'Content-Type': type, 'Cache-Control': 'private, max-age=60', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch (e) {
    return new Response(e instanceof StoreError ? e.message : 'Error', { status: e instanceof StoreError && e.code === 'forbidden' ? 403 : 502 });
  }
}
