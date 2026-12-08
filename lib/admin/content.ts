import 'server-only';
import type { DocDef } from './schema';
import { readFileText, StoreError } from './store';

export interface LoadedDoc {
  data: unknown;
  /** Version the editor sends back on save; null for a file that doesn't exist yet. */
  version: string | null;
  error?: string;
}

/** Reads and parses one content file from the store. Never throws: problems come back as `error`. */
export async function loadDoc(def: DocDef): Promise<LoadedDoc> {
  try {
    const file = await readFileText(def.file);
    if (!file) return { data: emptyFor(def), version: null };
    return { data: JSON.parse(file.text), version: file.version };
  } catch (e) {
    const msg = e instanceof StoreError || e instanceof SyntaxError ? e.message : 'Could not load this file.';
    return { data: emptyFor(def), version: null, error: msg };
  }
}

function emptyFor(def: DocDef): unknown {
  if (def.root.kind === 'list') return [];
  if (def.root.nullable) return null;
  return {};
}
