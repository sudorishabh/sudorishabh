import type { Metadata } from 'next';
import { MediaLibrary, type MediaFile } from '@/components/admin/media-library';
import { folderDir, MEDIA_FOLDERS, publicUrl } from '@/lib/admin/media';
import { requireAdmin } from '@/lib/admin/session';
import { listFiles, storageInfo } from '@/lib/admin/store';

export const metadata: Metadata = { title: 'Media' };

export default async function MediaPage() {
  await requireAdmin();
  const lists = await Promise.all(
    MEDIA_FOLDERS.map(async (folder) =>
      (await listFiles(folderDir(folder)).catch(() => [])).map((f): MediaFile => ({ url: publicUrl(f.path), name: f.name, size: f.size, folder })),
    ),
  );
  const files = lists.flat().filter((f) => /\.(?:png|jpe?g|webp|gif|avif)$/i.test(f.name));

  return (
    <main>
      <header className='mb-7'>
        <h1 className='text-[26px] font-medium tracking-[-0.03em]'>Media</h1>
        <p className='mt-1 max-w-[62ch] text-fg-muted'>Images for your portrait, projects, logos and scraps. Copy a path into any image field, or upload straight from the field.</p>
      </header>
      <MediaLibrary
        files={files}
        readOnly={storageInfo().mode === 'none'}
      />
    </main>
  );
}
