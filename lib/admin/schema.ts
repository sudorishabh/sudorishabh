import type { MediaFolder } from './media';

/*
  A small schema language for the admin panel. One field list per content
  file drives both the editor UI and the server-side validation, so the two
  can never disagree. Isomorphic: no server-only imports here.
*/

type Obj = Record<string, unknown>;

interface Base {
  key: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** Lay out at half width beside its neighbour. */
  half?: boolean;
  /** Hide (and drop from the saved data) unless this returns true for the parent object. */
  showIf?: (parent: Obj) => boolean;
}

export interface TextField extends Base {
  type: 'text' | 'textarea' | 'url' | 'email' | 'date' | 'image';
  placeholder?: string;
  /** Must match, e.g. a slug. */
  pattern?: { re: RegExp; message: string };
  /** No two items in the same list may share this value. */
  unique?: boolean;
  /** Save '' instead of leaving the key out when empty. */
  keepEmpty?: boolean;
  /** Autocomplete suggestions, from the whole document. */
  suggest?: (root: unknown) => string[];
  /** Fill in as a slug of this sibling field until edited by hand. */
  slugFrom?: string;
  /** Image fields: where uploads go. */
  folder?: MediaFolder;
}

export interface NumberField extends Base {
  type: 'number';
  min?: number;
  max?: number;
  step?: number;
}

export interface BoolField extends Base {
  type: 'bool';
  /** Leave the key out when false (for optional flags like `core`). */
  omitFalse?: boolean;
}

export interface SelectField extends Base {
  type: 'select';
  options: readonly string[];
}

/** Palette colour 1–5. */
export interface ToneField extends Base {
  type: 'tone';
}

/** string[] edited as chips. */
export interface TagsField extends Base {
  type: 'tags';
  placeholder?: string;
}

/** string[] edited one paragraph per blank-line-separated block. */
export interface LinesField extends Base {
  type: 'lines';
}

/** A note body: paragraphs, headings, code, quotes and lists. */
export interface BlocksField extends Base {
  type: 'blocks';
}

export interface ListField extends Base {
  type: 'list';
  fields: Field[];
  /** Title of a collapsed item. */
  itemLabel?: (item: Obj, index: number) => string;
  /** Shown under the title of a collapsed item. */
  itemMeta?: (item: Obj) => string;
  newItem: () => Obj;
  addLabel?: string;
}

export interface GroupField extends Base {
  type: 'group';
  fields: Field[];
  /** May be left out; dropped from the saved data while every field inside is empty. */
  optional?: boolean;
}

export type Field = TextField | NumberField | BoolField | SelectField | ToneField | TagsField | LinesField | BlocksField | ListField | GroupField;

export type Block = ['p', string] | ['h', string] | ['code', string, string] | ['quote', string] | ['list', string[]];
export const BLOCK_TYPES = ['p', 'h', 'code', 'quote', 'list'] as const;

export type Errors = Record<string, string>;
export type Validated = { ok: true; data: unknown } | { ok: false; errors: Errors };

/* ── validation ──────────────────────────────────────────────────────── */

/** 'Hello, World!' → 'hello-world' */
export const slugify = (s: string): string =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SAFE_URL = /^(?:https?:\/\/[^\s]+|mailto:[^\s]+|\/[^\s]*|#[^\s]*)$/i;
const IMAGE = /^(?:\/[^\s]+|https:\/\/[^\s]+)$/i;
const MAX_TEXT = 50_000;

const join = (path: string, key: string | number) => (path ? `${path}.${key}` : String(key));
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown) => (typeof v === 'string' ? v : v == null ? '' : String(v));

function validDate(s: string) {
  if (!DATE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(s);
}

/** Returns the cleaned value, or undefined to leave the key out. */
function checkField(f: Field, raw: unknown, path: string, errors: Errors): unknown {
  const fail = (msg: string) => {
    errors[path] = msg;
    return undefined;
  };

  switch (f.type) {
    case 'text':
    case 'textarea':
    case 'url':
    case 'email':
    case 'date':
    case 'image': {
      const v = f.type === 'textarea' ? str(raw).replace(/\r\n/g, '\n') : str(raw).trim();
      if (!v.trim()) {
        if (f.required) return fail(`${f.label} is required.`);
        return f.keepEmpty ? '' : undefined;
      }
      if (v.length > MAX_TEXT) return fail(`${f.label} is too long.`);
      if (f.type === 'url' && !SAFE_URL.test(v)) return fail('Use an https:// link, a mailto: address or a /path.');
      if (f.type === 'email' && !EMAIL.test(v)) return fail('That doesn’t look like an email address.');
      if (f.type === 'date' && !validDate(v)) return fail('Use a real date as YYYY-MM-DD.');
      if (f.type === 'image' && !IMAGE.test(v)) return fail('Use a /images/… path or an https:// URL.');
      if (f.pattern && !f.pattern.re.test(v)) return fail(f.pattern.message);
      return v;
    }

    case 'number': {
      if (raw === '' || raw == null) return f.required ? fail(`${f.label} is required.`) : undefined;
      const n = typeof raw === 'number' ? raw : Number(raw);
      if (!Number.isFinite(n)) return fail(`${f.label} must be a number.`);
      if (f.min !== undefined && n < f.min) return fail(`${f.label} must be at least ${f.min}.`);
      if (f.max !== undefined && n > f.max) return fail(`${f.label} must be at most ${f.max}.`);
      return n;
    }

    case 'bool': {
      const b = raw === true;
      return !b && f.omitFalse ? undefined : b;
    }

    case 'select': {
      const v = str(raw);
      if (!v) return f.required ? fail(`Choose a ${f.label.toLowerCase()}.`) : undefined;
      return f.options.includes(v) ? v : fail(`${f.label} must be one of: ${f.options.join(', ')}.`);
    }

    case 'tone': {
      const n = Number(raw);
      return Number.isInteger(n) && n >= 1 && n <= 5 ? n : fail('Pick a colour from 1 to 5.');
    }

    case 'tags': {
      const list = Array.isArray(raw) ? raw.map((t) => str(t).trim()).filter(Boolean) : [];
      if (f.required && !list.length) return fail(`Add at least one ${f.label.toLowerCase()}.`);
      return [...new Set(list)];
    }

    case 'lines': {
      const list = Array.isArray(raw) ? raw.map((t) => str(t).replace(/\r\n/g, '\n').trim()).filter(Boolean) : [];
      if (f.required && !list.length) return fail(`${f.label} is required.`);
      return list.length ? list : undefined;
    }

    case 'blocks':
      return checkBlocks(f, raw, path, errors);

    case 'group': {
      if (!isObj(raw)) return f.optional ? undefined : fail(`${f.label} is missing.`);
      const out = checkObject(f.fields, raw, path, errors);
      return f.optional && !Object.keys(out).length ? undefined : out;
    }

    case 'list': {
      const items = Array.isArray(raw) ? raw : [];
      const out = items.map((item, i) => checkObject(f.fields, isObj(item) ? item : {}, join(path, i), errors));
      for (const u of f.fields.filter((x): x is TextField => 'unique' in x && Boolean(x.unique))) {
        const seen = new Map<string, number>();
        out.forEach((item, i) => {
          const v = str(item[u.key]).toLowerCase();
          if (!v) return;
          if (seen.has(v)) errors[join(join(path, i), u.key)] = `Another item already uses “${item[u.key]}”.`;
          else seen.set(v, i);
        });
      }
      if (f.required && !out.length) return fail(`Add at least one item to ${f.label.toLowerCase()}.`);
      return out;
    }
  }
}

function checkBlocks(f: BlocksField, raw: unknown, path: string, errors: Errors): Block[] | undefined {
  const blocks = Array.isArray(raw) ? raw : [];
  const out: Block[] = [];
  blocks.forEach((b, i) => {
    const at = join(path, i);
    if (!Array.isArray(b) || !BLOCK_TYPES.includes(b[0])) {
      errors[at] = 'Unknown block type.';
      return;
    }
    const [kind] = b;
    if (kind === 'code') {
      const src = str(b[2]).replace(/\r\n/g, '\n');
      if (src.trim()) out.push(['code', str(b[1]).trim() || 'txt', src]);
    } else if (kind === 'list') {
      const items = (Array.isArray(b[1]) ? b[1] : []).map((t: unknown) => str(t).trim()).filter(Boolean);
      if (items.length) out.push(['list', items]);
    } else {
      const text = str(b[1]).replace(/\r\n/g, '\n').trim();
      if (text) out.push([kind, text] as Block);
    }
  });
  if (f.required && !out.length) errors[path] = `${f.label} needs at least one block.`;
  return out;
}

function checkObject(fields: Field[], raw: Obj, path: string, errors: Errors): Obj {
  const out: Obj = {};
  for (const f of fields) {
    if (f.showIf && !f.showIf(raw)) continue;
    const v = checkField(f, raw[f.key], join(path, f.key), errors);
    if (v !== undefined) out[f.key] = v;
  }
  return out;
}

/* ── documents ───────────────────────────────────────────────────────── */

export type DocRoot =
  | {
      kind: 'object';
      fields: Field[];
      /** The whole document may be null (hidden on the site); `empty` is what "turn on" starts from. */
      nullable?: { onLabel: string; offLabel: string; empty: () => Obj };
      /** Keep keys the form doesn't edit (e.g. a hand-pinned calendar). */
      passthrough?: boolean;
    }
  | { kind: 'list'; list: Omit<ListField, 'key' | 'label' | 'type'> };

export interface DocDef {
  id: string;
  label: string;
  description: string;
  /** Repository path of the JSON file. */
  file: string;
  /** Path data for a 24×24 stroked icon. */
  icon: string;
  root: DocRoot;
}

/** The root list as an ordinary list field, so the editor and validator share one code path. */
export const rootList = (def: DocDef & { root: { kind: 'list' } }): ListField => ({ ...def.root.list, key: '', label: def.label, type: 'list' });

export function validateDoc(def: DocDef, value: unknown): Validated {
  const errors: Errors = {};
  let data: unknown;
  const root = def.root;
  if (root.kind === 'list') {
    data = checkField(rootList({ ...def, root }), value, '', errors);
  } else if (value === null && root.nullable) {
    data = null;
  } else {
    const raw = isObj(value) ? value : {};
    const checked = checkObject(root.fields, raw, '', errors);
    data = root.passthrough ? { ...stripKnown(raw, root.fields), ...checked } : checked;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}

function stripKnown(raw: Obj, fields: Field[]): Obj {
  const known = new Set(fields.map((f) => f.key));
  return Object.fromEntries(Object.entries(raw).filter(([k]) => !known.has(k)));
}

/** A rough count for the dashboard: list length, or filled fields. */
export function docSummary(def: DocDef, data: unknown): string {
  if (def.root.kind === 'list') {
    const n = Array.isArray(data) ? data.length : 0;
    return n === 0 ? 'Empty' : `${n} item${n === 1 ? '' : 's'}`;
  }
  if (data === null) return 'Hidden';
  const lists = def.root.fields.filter((f): f is ListField => f.type === 'list');
  if (lists.length && isObj(data)) {
    return lists.map((l) => `${Array.isArray(data[l.key]) ? (data[l.key] as unknown[]).length : 0} ${l.label.toLowerCase()}`).join(' · ');
  }
  return 'Set';
}
