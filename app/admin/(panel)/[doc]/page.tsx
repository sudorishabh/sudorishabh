import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DocEditor } from '@/components/admin/editor/doc-editor';
import { loadDoc } from '@/lib/admin/content';
import { docById } from '@/lib/admin/docs';
import { requireAdmin } from '@/lib/admin/session';
import { storageInfo } from '@/lib/admin/store';

type Props = { params: Promise<{ doc: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: docById((await params).doc)?.label ?? 'Not found' };
}

export default async function EditDocPage({ params }: Props) {
  await requireAdmin();
  const def = docById((await params).doc);
  if (!def) notFound();
  const loaded = await loadDoc(def);
  const { mode } = storageInfo();

  return (
    <main>
      <header className='mb-7'>
        <h1 className='text-[26px] font-medium tracking-[-0.03em]'>{def.label}</h1>
        <p className='mt-1 max-w-[62ch] text-fg-muted'>{def.description}</p>
      </header>
      {loaded.error ? (
        <p
          role='alert'
          className='rounded-xl border border-[#e5484d]/50 px-4 py-3 text-[13.5px] text-[#e5484d]'>
          Couldn’t load {def.file}: {loaded.error}
        </p>
      ) : (
        <DocEditor
          docId={def.id}
          initial={loaded.data}
          version={loaded.version}
          mode={mode}
        />
      )}
    </main>
  );
}
