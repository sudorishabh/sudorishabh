'use client';

import { useEffect, useEffectEvent, useState, useTransition } from 'react';
import { saveDoc } from '@/app/admin/(panel)/[doc]/actions';
import { Icon } from '@/components/icons';
import { docById } from '@/lib/admin/docs';
import { rootList, validateDoc, type Errors } from '@/lib/admin/schema';
import type { StorageMode } from '@/lib/admin/store';
import { useModKey } from '@/lib/hooks';
import { BUTTON_GHOST, BUTTON_PRIMARY, CARD } from '../ui';
import { EditorProvider, FieldsGrid, ListEditor } from './fields';

type Status = { kind: 'idle' } | { kind: 'saved'; commitUrl?: string } | { kind: 'error'; message: string; conflict?: boolean };

const SAVED_COPY: Record<StorageMode, string> = {
  github: 'Saved and committed. Live after the next deploy, usually about a minute.',
  local: 'Saved to the local file.',
  none: '',
};

export function DocEditor({ docId, initial, version: initialVersion, mode }: { docId: string; initial: unknown; version: string | null; mode: StorageMode }) {
  // The schema holds functions, so it is looked up here rather than passed from the server.
  const def = docById(docId)!;
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [version, setVersion] = useState(initialVersion);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [pending, startTransition] = useTransition();
  const mod = useModKey();

  const readOnly = mode === 'none';
  const dirty = JSON.stringify(value) !== saved;

  const edit = (next: unknown) => {
    setValue(next);
    // Field errors stay marked until the next save; the bar goes back to "Unsaved changes".
    if (status.kind !== 'idle') setStatus({ kind: 'idle' });
  };

  const revealFirstError = () => requestAnimationFrame(() => document.querySelector('[data-field-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));

  function save() {
    if (readOnly || pending || !dirty) return;
    const check = validateDoc(def, value);
    if (!check.ok) {
      const n = Object.keys(check.errors).length;
      setErrors(check.errors);
      setStatus({ kind: 'error', message: `${n} field${n === 1 ? ' needs' : 's need'} attention.` });
      revealFirstError();
      return;
    }
    setErrors({});
    startTransition(async () => {
      const res = await saveDoc(docId, check.data, version);
      if (res.ok) {
        setValue(res.data);
        setSaved(JSON.stringify(res.data));
        setVersion(res.version);
        setStatus({ kind: 'saved', commitUrl: res.commitUrl });
      } else {
        if (res.errors) {
          setErrors(res.errors);
          revealFirstError();
        }
        setStatus({ kind: 'error', message: res.message, conflict: res.conflict });
      }
    });
  }

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      save();
    }
  });
  useEffect(() => {
    const h = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const root = def.root;

  return (
    <EditorProvider value={{ errors, root: value }}>
      {readOnly && (
        <p className='mb-6 rounded-xl border border-line bg-surface-2 px-4 py-3 text-[13.5px] text-fg-muted'>
          Saving isn’t configured on this deploy, so this editor is read-only. See the dashboard for setup.
        </p>
      )}

      <fieldset
        disabled={readOnly}
        className='min-w-0'>
        {root.kind === 'list' ? (
          <ListEditor
            field={rootList({ ...def, root })}
            items={Array.isArray(value) ? value : []}
            onChange={edit}
            path=''
          />
        ) : root.nullable && value === null ? (
          <div className={`${CARD} flex flex-col items-start gap-3 p-6`}>
            <p className='text-fg-muted'>This is hidden on the site right now.</p>
            <button
              type='button'
              onClick={() => edit(root.nullable!.empty())}
              className={BUTTON_PRIMARY}>
              {root.nullable.onLabel}
            </button>
          </div>
        ) : (
          <div className={`${CARD} flex flex-col gap-5 p-5 sm:p-6`}>
            {root.nullable && (
              <button
                type='button'
                onClick={() => edit(null)}
                className={`${BUTTON_GHOST} self-start`}>
                {root.nullable.offLabel}
              </button>
            )}
            <FieldsGrid
              fields={root.fields}
              value={value}
              onChange={edit}
              path=''
            />
          </div>
        )}
      </fieldset>

      <div className='sticky bottom-4 z-10 mt-8'>
        <div className={`${CARD} flex flex-wrap items-center gap-3 px-4 py-3 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.35)]`}>
          <p
            role='status'
            className='min-w-0 flex-1 text-[13.5px]'>
            {status.kind === 'error' ? (
              <span className='text-[#e5484d]'>{status.message}</span>
            ) : status.kind === 'saved' && !dirty ? (
              <span className='inline-flex flex-wrap items-center gap-x-2 text-fg-muted'>
                <span className='size-[7px] rounded-full bg-c3' />
                {SAVED_COPY[mode]}
                {status.commitUrl && (
                  <a
                    href={status.commitUrl}
                    target='_blank'
                    rel='noreferrer'
                    className='inline-flex items-center gap-1 text-fg underline-offset-4 hover:underline'>
                    View commit
                    <Icon
                      d='M7 17 17 7M8 7h9v9'
                      size={11}
                    />
                  </a>
                )}
              </span>
            ) : dirty ? (
              <span className='text-fg'>Unsaved changes</span>
            ) : (
              <span className='text-fg-subtle'>{def.file}</span>
            )}
          </p>
          {status.kind === 'error' && status.conflict && (
            <button
              type='button'
              onClick={() => location.reload()}
              className={BUTTON_GHOST}>
              Reload
            </button>
          )}
          {dirty && (
            <button
              type='button'
              disabled={pending}
              onClick={() => {
                setValue(JSON.parse(saved));
                setErrors({});
                setStatus({ kind: 'idle' });
              }}
              className={BUTTON_GHOST}>
              Discard
            </button>
          )}
          <button
            type='button'
            onClick={save}
            disabled={readOnly || pending || !dirty}
            className={BUTTON_PRIMARY}>
            {pending ? 'Saving…' : 'Save'}
            {!pending && <kbd className='hidden font-mono text-[11px] opacity-60 sm:inline'>{mod} S</kbd>}
          </button>
        </div>
      </div>
    </EditorProvider>
  );
}
