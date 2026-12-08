'use client';

import { useRef, useState, useTransition } from 'react';
import { uploadImage } from '@/app/admin/(panel)/media/actions';
import { ACCEPT, MAX_UPLOAD_BYTES, type MediaFolder } from '@/lib/admin/media';

/** Picks an image, uploads it to `folder` and reports the new '/images/…' path. */
export function UploadButton({
  folder,
  onUploaded,
  className,
  label = 'Upload',
}: {
  folder: MediaFolder;
  onUploaded: (url: string) => void;
  className: string;
  label?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const upload = (file: File) => {
    setError(null);
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(`Images must be under ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`);
      return;
    }
    const form = new FormData();
    form.set('file', file);
    form.set('folder', folder);
    startTransition(async () => {
      const res = await uploadImage(form);
      if (res.ok) onUploaded(res.url);
      else setError(res.message);
    });
  };

  return (
    <span className='inline-flex flex-col gap-1'>
      <button
        type='button'
        disabled={pending}
        onClick={() => input.current?.click()}
        className={className}>
        {pending ? 'Uploading…' : label}
      </button>
      <input
        ref={input}
        type='file'
        accept={ACCEPT}
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) upload(file);
        }}
      />
      {error && (
        <span
          role='alert'
          className='text-[12.5px] text-[#e5484d]'>
          {error}
        </span>
      )}
    </span>
  );
}
