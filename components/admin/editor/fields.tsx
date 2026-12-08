'use client';

/* eslint-disable @next/next/no-img-element -- previews show arbitrary paths and URLs at thumbnail size */

import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { Icon } from '@/components/icons';
import { BLOCK_TYPES, slugify, type Block, type BlocksField, type Errors, type Field, type ListField, type TagsField } from '@/lib/admin/schema';
import { previewUrl, type MediaFolder } from '@/lib/admin/media';
import { UploadButton } from '../upload-button';
import { BUTTON_GHOST, INPUT, LABEL } from '../ui';

type Obj = Record<string, unknown>;

/* ── shared editor state ─────────────────────────────────────────────── */

interface EditorState {
  errors: Errors;
  /** The whole document, for fields whose suggestions depend on it. */
  root: unknown;
}

const EditorContext = createContext<EditorState>({ errors: {}, root: null });
export const EditorProvider = EditorContext.Provider;

const join = (path: string, key: string | number) => (path ? `${path}.${key}` : String(key));
const hasErrorUnder = (errors: Errors, path: string) => Object.keys(errors).some((k) => k === path || k.startsWith(`${path}.`));
const asObj = (v: unknown): Obj => (typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as Obj) : {});
const asList = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const asText = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));

const ICON = {
  up: 'm6 15 6-6 6 6',
  down: 'm6 9 6 6 6-6',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3',
  plus: 'M12 5v14M5 12h14',
  chevron: 'm9 6 6 6-6 6',
  x: 'M6 6l12 12M18 6 6 18',
};

/* ── layout ──────────────────────────────────────────────────────────── */

/** Lays out an object's fields on a two-column grid; `half` fields share a row. */
export function FieldsGrid({ fields, value, onChange, path }: { fields: Field[]; value: unknown; onChange: (v: Obj) => void; path: string }) {
  const obj = asObj(value);
  // A slug follows its source field for as long as it still matches what was generated.
  const update = (key: string, v: unknown) => {
    const next: Obj = { ...obj, [key]: v };
    for (const f of fields) {
      if ('slugFrom' in f && f.slugFrom === key && asText(obj[f.key]) === slugify(asText(obj[key]))) next[f.key] = slugify(asText(v));
    }
    onChange(next);
  };
  return (
    <div className='grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2'>
      {fields.map((f, i) => {
        if (f.showIf && !f.showIf(obj)) return null;
        const wide = !f.half || f.type === 'list' || f.type === 'group' || f.type === 'blocks';
        return (
          <div
            key={`${f.key}-${i}`}
            className={wide ? 'sm:col-span-2' : ''}>
            <FieldControl
              field={f}
              value={obj[f.key]}
              onChange={(v) => update(f.key, v)}
              path={join(path, f.key)}
            />
          </div>
        );
      })}
    </div>
  );
}

function FieldShell({ field, path, htmlFor, children }: { field: Field; path: string; htmlFor?: string; children: ReactNode }) {
  const { errors } = useContext(EditorContext);
  const error = errors[path];
  return (
    <div
      className='flex flex-col gap-1.5'
      data-field-error={error ? '' : undefined}>
      <label
        htmlFor={htmlFor}
        className={LABEL}>
        {field.label}
        {field.required && <span className='text-accent'> *</span>}
      </label>
      {children}
      {error ? <p className='text-[12.5px] text-[#e5484d]'>{error}</p> : field.hint && <p className='text-[12.5px] leading-[1.45] text-fg-subtle'>{field.hint}</p>}
    </div>
  );
}

/* ── one field ───────────────────────────────────────────────────────── */

function FieldControl({ field, value, onChange, path }: { field: Field; value: unknown; onChange: (v: unknown) => void; path: string }) {
  const id = useId();
  const { errors, root } = useContext(EditorContext);
  const invalid = Boolean(errors[path]);
  const cls = `${INPUT} ${invalid ? 'border-[#e5484d]' : ''}`;

  switch (field.type) {
    case 'text':
    case 'url':
    case 'email':
    case 'date': {
      const suggestions = field.type === 'text' && field.suggest ? field.suggest(root) : [];
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <input
            id={id}
            type={field.type === 'text' ? 'text' : field.type === 'url' ? 'text' : field.type}
            inputMode={field.type === 'url' ? 'url' : undefined}
            value={asText(value)}
            placeholder={field.placeholder}
            list={suggestions.length ? `${id}-list` : undefined}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid}
            className={cls}
          />
          {suggestions.length > 0 && (
            <datalist id={`${id}-list`}>
              {suggestions.map((s) => (
                <option
                  key={s}
                  value={s}
                />
              ))}
            </datalist>
          )}
        </FieldShell>
      );
    }

    case 'textarea':
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <textarea
            id={id}
            value={asText(value)}
            placeholder={field.placeholder}
            rows={3}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid}
            className={`${cls} field-sizing-content min-h-[84px] resize-y leading-[1.55]`}
          />
        </FieldShell>
      );

    case 'image':
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <ImageInput
            id={id}
            folder={field.folder ?? ''}
            value={asText(value)}
            onChange={onChange}
            className={cls}
          />
        </FieldShell>
      );

    case 'number':
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <input
            id={id}
            type='number'
            value={typeof value === 'number' || typeof value === 'string' ? value : ''}
            min={field.min}
            max={field.max}
            step={field.step ?? 1}
            onChange={(e) => onChange(e.target.value === '' ? '' : Number(e.target.value))}
            aria-invalid={invalid}
            className={cls}
          />
        </FieldShell>
      );

    case 'select':
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <select
            id={id}
            value={asText(value)}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid}
            className={`${cls} appearance-none bg-[length:12px] bg-[right_12px_center] bg-no-repeat pr-8`}
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23888%27 stroke-width=%272.5%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")' }}>
            {!field.required && <option value=''>—</option>}
            {field.options.map((o) => (
              <option
                key={o}
                value={o}>
                {o}
              </option>
            ))}
          </select>
        </FieldShell>
      );

    case 'bool':
      return (
        <label className='flex h-full min-h-[38px] cursor-pointer items-center gap-3 self-end pt-5 text-[14px] text-fg'>
          <input
            type='checkbox'
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className='peer sr-only'
          />
          <span
            aria-hidden='true'
            className='relative h-5 w-9 flex-none rounded-full bg-line-strong transition-colors peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-bg after:transition-transform peer-checked:after:translate-x-4'
          />
          <span className='flex flex-col'>
            {field.label}
            {field.hint && <span className='text-[12.5px] text-fg-subtle'>{field.hint}</span>}
          </span>
        </label>
      );

    case 'tone':
      return (
        <FieldShell
          field={field}
          path={path}>
          <div
            role='radiogroup'
            aria-label={field.label}
            className='flex h-[38px] items-center gap-2'>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type='button'
                role='radio'
                aria-checked={value === n}
                aria-label={`Colour ${n}`}
                onClick={() => onChange(n)}
                className={`size-7 rounded-full transition-transform hover:scale-110 ${value === n ? 'ring-2 ring-fg ring-offset-2 ring-offset-surface' : ''}`}
                style={{ background: `var(--c${n})` }}
              />
            ))}
          </div>
        </FieldShell>
      );

    case 'tags':
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <TagsInput
            id={id}
            field={field}
            value={asList(value).map(asText)}
            onChange={onChange}
            invalid={invalid}
          />
        </FieldShell>
      );

    case 'lines':
      return (
        <FieldShell
          field={field}
          path={path}
          htmlFor={id}>
          <textarea
            id={id}
            value={asList(value).map(asText).join('\n\n')}
            rows={5}
            onChange={(e) => onChange(e.target.value.split('\n\n'))}
            aria-invalid={invalid}
            className={`${cls} field-sizing-content min-h-[120px] resize-y leading-[1.55]`}
          />
        </FieldShell>
      );

    case 'blocks':
      return (
        <BlocksEditor
          field={field}
          value={asList(value) as Block[]}
          onChange={onChange}
          path={path}
        />
      );

    case 'group':
      return (
        <fieldset className='flex flex-col gap-4 rounded-xl border border-line p-4'>
          <legend className={`${LABEL} px-1.5`}>{field.label}</legend>
          {field.hint && <p className='-mt-1 text-[12.5px] leading-[1.45] text-fg-subtle'>{field.hint}</p>}
          <FieldsGrid
            fields={field.fields}
            value={value}
            onChange={onChange}
            path={path}
          />
        </fieldset>
      );

    case 'list':
      return (
        <ListEditor
          field={field}
          items={asList(value)}
          onChange={onChange}
          path={path}
        />
      );
  }
}

/* ── image path ──────────────────────────────────────────────────────── */

function ImageInput({ id, folder, value, onChange, className }: { id: string; folder: MediaFolder; value: string; onChange: (v: string) => void; className: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  const showPreview = value && broken !== value && /^(?:\/|https:\/\/)/.test(value);
  return (
    <div className='flex items-start gap-2'>
      <span className='grid size-[38px] flex-none place-items-center overflow-hidden rounded-[10px] border border-line bg-surface-2 text-fg-subtle'>
        {showPreview ? (
          <img
            src={previewUrl(value)}
            alt=''
            onError={() => setBroken(value)}
            className='size-full object-cover'
          />
        ) : (
          <Icon
            d='M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01'
            size={15}
            strokeWidth={1.7}
          />
        )}
      </span>
      <input
        id={id}
        type='text'
        value={value}
        placeholder='/images/…'
        onChange={(e) => onChange(e.target.value)}
        className={className}
      />
      <UploadButton
        folder={folder}
        onUploaded={onChange}
        className={`${BUTTON_GHOST} h-[38px] flex-none`}
      />
    </div>
  );
}

/* ── chips ───────────────────────────────────────────────────────────── */

function TagsInput({ id, field, value, onChange, invalid }: { id: string; field: TagsField; value: string[]; onChange: (v: string[]) => void; invalid: boolean }) {
  const [draft, setDraft] = useState('');
  const add = (raw: string) => {
    const next = raw
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t && !value.includes(t));
    if (next.length) onChange([...value, ...next]);
    setDraft('');
  };
  return (
    <div className={`${INPUT} flex flex-wrap items-center gap-1.5 py-1.5 focus-within:border-accent ${invalid ? 'border-[#e5484d]' : ''}`}>
      {value.map((t, i) => (
        <span
          key={`${t}-${i}`}
          className='inline-flex h-7 items-center gap-1 rounded-full bg-surface-2 pr-1 pl-2.5 text-[13px] text-fg'>
          {t}
          <button
            type='button'
            aria-label={`Remove ${t}`}
            onClick={() => onChange(value.filter((_, j) => j !== i))}
            className='grid size-5 place-items-center rounded-full text-fg-subtle hover:bg-line-strong hover:text-fg'>
            <Icon
              d={ICON.x}
              size={11}
            />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        placeholder={value.length ? '' : (field.placeholder ?? 'Type and press Enter')}
        onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            add(draft);
          } else if (e.key === 'Backspace' && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={() => draft && add(draft)}
        className='min-w-[120px] flex-1 bg-transparent py-1 outline-none'
      />
    </div>
  );
}

/* ── item toolbar ────────────────────────────────────────────────────── */

function ToolButton({ label, icon, onClick, disabled, danger }: { label: string; icon: string; onClick: () => void; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type='button'
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-7 place-items-center rounded-full text-fg-subtle transition-colors hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-30 ${danger ? 'hover:text-[#e5484d]' : 'hover:text-fg'}`}>
      <Icon
        d={icon}
        size={14}
      />
    </button>
  );
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type='button'
      onClick={onClick}
      className='flex h-10 items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong text-[13px] text-fg-muted transition-colors hover:border-fg-subtle hover:bg-surface-2 hover:text-fg'>
      <Icon
        d={ICON.plus}
        size={14}
      />
      {label}
    </button>
  );
}

/* ── lists ───────────────────────────────────────────────────────────── */

/**
 * Collapsible items with reorder, duplicate and delete. Nothing is final
 * until the document is saved, so deleting needs no confirmation: Discard
 * brings it back. Items holding an error open themselves.
 */
export function ListEditor({ field, items, onChange, path }: { field: ListField; items: unknown[]; onChange: (v: unknown[]) => void; path: string }) {
  const { errors } = useContext(EditorContext);
  const [open, setOpen] = useState<Set<number>>(() => new Set(items.length === 1 ? [0] : []));
  const nested = path !== '';

  const remap = (fn: (i: number) => number | null) =>
    setOpen((prev) => new Set([...prev].map(fn).filter((i): i is number => i !== null)));
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  const swap = (i: number, j: number) => {
    onChange(move(items, i, j));
    remap((k) => (k === i ? j : k === j ? i : k));
  };

  return (
    <div className='flex flex-col gap-2'>
      {nested && (
        <div className='flex items-baseline justify-between gap-3'>
          <span className={LABEL}>{field.label}</span>
          <span className='font-mono text-[11px] text-fg-subtle'>{items.length}</span>
        </div>
      )}
      {nested && field.hint && <p className='-mt-1 text-[12.5px] text-fg-subtle'>{field.hint}</p>}
      {errors[path] && (
        <p
          data-field-error=''
          className='text-[12.5px] text-[#e5484d]'>
          {errors[path]}
        </p>
      )}
      <ol className='flex flex-col gap-2'>
        {items.map((item, i) => {
          const at = join(path, i);
          const bad = hasErrorUnder(errors, at);
          const isOpen = open.has(i) || bad;
          const obj = asObj(item);
          const meta = field.itemMeta?.(obj);
          return (
            <li
              key={i}
              className={`rounded-xl border bg-surface ${bad ? 'border-[#e5484d]/60' : 'border-line'} ${nested ? 'bg-bg/40' : ''}`}>
              <div className='flex items-center gap-1 py-1.5 pr-1.5 pl-2'>
                <button
                  type='button'
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  className='flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1 text-left'>
                  <Icon
                    d={ICON.chevron}
                    size={13}
                    className={`flex-none text-fg-subtle transition-transform duration-150 ${isOpen ? 'rotate-90' : ''}`}
                  />
                  <span className='flex min-w-0 flex-col'>
                    <span className='truncate text-[14px] font-medium text-fg'>{field.itemLabel?.(obj, i) ?? `Item ${i + 1}`}</span>
                    {meta && <span className='truncate text-[12px] text-fg-subtle'>{meta}</span>}
                  </span>
                </button>
                <ToolButton
                  label='Move up'
                  icon={ICON.up}
                  disabled={i === 0}
                  onClick={() => swap(i, i - 1)}
                />
                <ToolButton
                  label='Move down'
                  icon={ICON.down}
                  disabled={i === items.length - 1}
                  onClick={() => swap(i, i + 1)}
                />
                <ToolButton
                  label='Duplicate'
                  icon={ICON.copy}
                  onClick={() => {
                    onChange([...items.slice(0, i + 1), structuredClone(item), ...items.slice(i + 1)]);
                    remap((k) => (k > i ? k + 1 : k));
                    setOpen((prev) => new Set(prev).add(i + 1));
                  }}
                />
                <ToolButton
                  label='Delete'
                  icon={ICON.trash}
                  danger
                  onClick={() => {
                    onChange(items.filter((_, j) => j !== i));
                    remap((k) => (k === i ? null : k > i ? k - 1 : k));
                  }}
                />
              </div>
              {isOpen && (
                <div className='border-t border-line px-4 pt-4 pb-5'>
                  <FieldsGrid
                    fields={field.fields}
                    value={item}
                    onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))}
                    path={at}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <AddButton
        label={field.addLabel ?? 'Add item'}
        onClick={() => {
          onChange([...items, field.newItem()]);
          setOpen((prev) => new Set(prev).add(items.length));
        }}
      />
    </div>
  );
}

/* ── note body ───────────────────────────────────────────────────────── */

const BLOCK_LABEL: Record<Block[0], string> = { p: 'Paragraph', h: 'Heading', code: 'Code', quote: 'Quote', list: 'List' };

function convert(block: Block, kind: Block[0]): Block {
  const text = block[0] === 'list' ? block[1].join('\n') : block[0] === 'code' ? block[2] : block[1];
  if (kind === 'code') return ['code', block[0] === 'code' ? block[1] : 'ts', text];
  if (kind === 'list') return ['list', text.split('\n')];
  return [kind, text];
}

function BlocksEditor({ field, value, onChange, path }: { field: BlocksField; value: Block[]; onChange: (v: Block[]) => void; path: string }) {
  const { errors } = useContext(EditorContext);
  const set = (i: number, b: Block) => onChange(value.map((x, j) => (j === i ? b : x)));
  const area = `${INPUT} field-sizing-content resize-y leading-[1.6]`;
  return (
    <div
      className='flex flex-col gap-2'
      data-field-error={errors[path] ? '' : undefined}>
      <span className={LABEL}>
        {field.label}
        {field.required && <span className='text-accent'> *</span>}
      </span>
      {errors[path] ? <p className='text-[12.5px] text-[#e5484d]'>{errors[path]}</p> : field.hint && <p className='-mt-1 text-[12.5px] text-fg-subtle'>{field.hint}</p>}
      <ol className='flex flex-col gap-2'>
        {value.map((b, i) => (
          <li
            key={i}
            className='flex flex-col gap-2 rounded-xl border border-line bg-bg/40 p-2.5'>
            <div className='flex items-center gap-1'>
              <select
                aria-label='Block type'
                value={b[0]}
                onChange={(e) => set(i, convert(b, e.target.value as Block[0]))}
                className='h-7 rounded-full border border-line-strong bg-surface px-2.5 font-mono text-[11.5px] text-fg-muted outline-none focus:border-accent'>
                {BLOCK_TYPES.map((t) => (
                  <option
                    key={t}
                    value={t}>
                    {BLOCK_LABEL[t]}
                  </option>
                ))}
              </select>
              {b[0] === 'code' && (
                <input
                  aria-label='Language'
                  value={b[1]}
                  onChange={(e) => set(i, ['code', e.target.value, b[2]])}
                  placeholder='ts'
                  className='h-7 w-20 rounded-full border border-line-strong bg-surface px-2.5 font-mono text-[11.5px] text-fg outline-none focus:border-accent'
                />
              )}
              <span className='flex-1' />
              <ToolButton
                label='Move up'
                icon={ICON.up}
                disabled={i === 0}
                onClick={() => onChange(move(value, i, i - 1))}
              />
              <ToolButton
                label='Move down'
                icon={ICON.down}
                disabled={i === value.length - 1}
                onClick={() => onChange(move(value, i, i + 1))}
              />
              <ToolButton
                label='Delete block'
                icon={ICON.trash}
                danger
                onClick={() => onChange(value.filter((_, j) => j !== i))}
              />
            </div>
            {b[0] === 'code' ? (
              <textarea
                aria-label='Code'
                value={b[2]}
                spellCheck={false}
                onChange={(e) => set(i, ['code', b[1], e.target.value])}
                className={`${area} min-h-[96px] font-mono text-[13px]`}
              />
            ) : b[0] === 'list' ? (
              <textarea
                aria-label='List items, one per line'
                value={b[1].join('\n')}
                placeholder='One item per line'
                onChange={(e) => set(i, ['list', e.target.value.split('\n')])}
                className={`${area} min-h-[72px]`}
              />
            ) : (
              <textarea
                aria-label={BLOCK_LABEL[b[0]]}
                value={b[1]}
                onChange={(e) => set(i, [b[0], e.target.value] as Block)}
                className={`${area} ${b[0] === 'h' ? 'min-h-[40px] text-[16px] font-medium' : b[0] === 'quote' ? 'min-h-[60px] font-serif text-[17px] italic' : 'min-h-[72px]'}`}
              />
            )}
          </li>
        ))}
      </ol>
      <div className='flex flex-wrap gap-1.5'>
        {BLOCK_TYPES.map((t) => (
          <button
            key={t}
            type='button'
            onClick={() => onChange([...value, convert(['p', ''], t)])}
            className='inline-flex h-8 items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3 text-[12.5px] text-fg-muted transition-colors hover:border-fg-subtle hover:bg-surface-2 hover:text-fg'>
            <Icon
              d={ICON.plus}
              size={12}
            />
            {BLOCK_LABEL[t]}
          </button>
        ))}
      </div>
    </div>
  );
}
