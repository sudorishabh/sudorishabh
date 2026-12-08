'use server';

import { folderDir, MAX_UPLOAD_BYTES, MEDIA_FOLDERS, publicUrl, type MediaFolder } from '@/lib/admin/media';
import { slugify } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { listFiles, saveFile, StoreError } from '@/lib/admin/store';

export type UploadResponse = { ok: true; url: string } | { ok: false; message: string };

/** The real type comes from the file's first bytes, never from its name or the browser's claim. */
function sniff(b: Buffer): string | null {
  if (b.length < 12) return null;
  if (b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.toString('ascii', 0, 4) === 'GIF8') return 'gif';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (b.toString('ascii', 4, 8) === 'ftyp' && /^avi[fs]$/.test(b.toString('ascii', 8, 12))) return 'avif';
  return null;
}

export async function uploadImage(form: FormData): Promise<UploadResponse> {
  await requireAdmin();
  const file = form.get('file');
  const folder = String(form.get('folder') ?? '') as MediaFolder;
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: 'Choose an image to upload.' };
  if (!MEDIA_FOLDERS.includes(folder)) return { ok: false, message: 'Unknown folder.' };
  if (file.size > MAX_UPLOAD_BYTES) return { ok: false, message: `Images must be under ${MAX_UPLOAD_BYTES / 1024 / 1024} MB. Try exporting it as WebP.` };

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext) return { ok: false, message: 'Only PNG, JPEG, WebP, GIF and AVIF images can be uploaded.' };

  try {
    const dir = folderDir(folder);
    const taken = new Set((await listFiles(dir)).map((f) => f.name.toLowerCase()));
    const base = slugify(file.name.replace(/\.[^.]+$/, '')) || 'image';
    let name = `${base}.${ext}`;
    for (let n = 2; taken.has(name); n++) name = `${base}-${n}.${ext}`;
    const path = `${dir}/${name}`;
    await saveFile(path, bytes, null, `content(media): upload ${path.replace(/^public\//, '')} from the admin panel`);
    return { ok: true, url: publicUrl(path) };
  } catch (e) {
    if (e instanceof StoreError) return { ok: false, message: e.message };
    console.error('admin upload failed', e);
    return { ok: false, message: 'Upload failed. Try again in a moment.' };
  }
}
