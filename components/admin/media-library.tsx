'use client';

/* eslint-disable @next/next/no-img-element -- thumbnails of arbitrary uploads */

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { MEDIA_FOLDERS, previewUrl, type MediaFolder } from '@/lib/admin/media';
import { copyText } from '@/lib/utils';
import { UploadButton } from './upload-button';
import { BUTTON_PRIMARY, CARD, INPUT, LABEL } from './ui';

export interface MediaFile {
  url: string;
  name: string;
  size: number;
  folder: MediaFolder;
}

const kb = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);
const folderLabel = (f: MediaFolder) => (f ? `images/${f}` : 'images');

export function MediaLibrary({ files, readOnly }: { files: MediaFile[]; readOnly: boolean }) {
  const router = useRouter();
  const [folder, setFolder] = useState<MediaFolder>('');
  const [copied, setCopied] = useState<string | null>(null);
  const [last, setLast] = useState<string | null>(null);

  const copy = async (url: string) => {
    await copyText(url);
    setCopied(url);
    setTimeout(() => setCopied((c) => (c === url ? null : c)), 1400);
  };

  return (
    <div className='flex flex-col gap-8'>
      {!readOnly && (
        <section className={`${CARD} flex flex-wrap items-end gap-3 p-5`}>
          <label className='flex flex-col gap-1.5'>
            <span className={LABEL}>Folder</span>
            <select
              value={folder}
              onChange={(e) => setFolder(e.target.value as MediaFolder)}
              className={`${INPUT} w-auto min-w-[180px]`}>
              {MEDIA_FOLDERS.map((f) => (
                <option
                  key={f}
                  value={f}>
                  {folderLabel(f)}
                </option>
              ))}
            </select>
          </label>
          <UploadButton
            folder={folder}
            label='Upload image'
            className={BUTTON_PRIMARY}
            onUploaded={(url) => {
              setLast(url);
              router.refresh();
            }}
          />
          <p className='basis-full text-[12.5px] text-fg-subtle'>
            PNG, JPEG, WebP, GIF or AVIF, up to 4 MB. WebP keeps pages fast.
            {last && (
              <>
                {' '}
                Uploaded <code className='font-mono text-fg'>{last}</code>.
              </>
            )}
          </p>
        </section>
      )}

      {MEDIA_FOLDERS.map((f) => {
        const inFolder = files.filter((x) => x.folder === f);
        if (!inFolder.length) return null;
        return (
          <section
            key={f}
            className='flex flex-col gap-3'>
            <h2 className={LABEL}>
              {folderLabel(f)} <span className='text-fg-subtle/70'>· {inFolder.length}</span>
            </h2>
            <ul className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
              {inFolder.map((file) => (
                <li
                  key={file.url}
                  className={`${CARD} overflow-hidden ${last === file.url ? 'ring-2 ring-accent' : ''}`}>
                  <div className='aspect-[4/3] bg-surface-2'>
                    <img
                      src={previewUrl(file.url)}
                      alt=''
                      loading='lazy'
                      className='size-full object-cover'
                    />
                  </div>
                  <div className='flex flex-col gap-1 p-3'>
                    <span className='truncate text-[13px] text-fg'>{file.name}</span>
                    <span className='flex items-center justify-between gap-2 font-mono text-[11px] text-fg-subtle'>
                      {kb(file.size)}
                      <button
                        type='button'
                        onClick={() => copy(file.url)}
                        className='rounded-full px-2 py-0.5 text-fg-muted hover:bg-surface-2 hover:text-fg'>
                        {copied === file.url ? 'Copied' : 'Copy path'}
                      </button>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {files.length === 0 && <p className='text-fg-muted'>No images yet. Uploads land in public/images and can be used in any image field.</p>}
    </div>
  );
}
