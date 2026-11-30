'use server';

import { docById } from '@/lib/admin/docs';
import { validateDoc, type Errors } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { saveFile, StoreError } from '@/lib/admin/store';

export type SaveResponse =
  | { ok: true; data: unknown; version: string; commitUrl?: string }
  | { ok: false; message: string; errors?: Errors; conflict?: boolean };

/** Validates a whole content file and saves it, refusing if it changed since `version` was read. */
export async function saveDoc(docId: string, value: unknown, version: string | null): Promise<SaveResponse> {
  await requireAdmin();
  const def = docById(docId);
  if (!def) return { ok: false, message: 'Unknown content file.' };

  const result = validateDoc(def, value);
  if (!result.ok) {
    const n = Object.keys(result.errors).length;
    return { ok: false, message: `${n} field${n === 1 ? ' needs' : 's need'} attention.`, errors: result.errors };
  }

  try {
    const bytes = Buffer.from(JSON.stringify(result.data, null, 2) + '\n', 'utf8');
    const saved = await saveFile(def.file, bytes, version, `content(${def.id}): update ${def.label.toLowerCase()} from the admin panel`);
    return { ok: true, data: result.data, ...saved };
  } catch (e) {
    if (e instanceof StoreError) return { ok: false, message: e.message, conflict: e.code === 'conflict' };
    console.error('admin save failed', e);
    return { ok: false, message: 'Saving failed. Try again in a moment.' };
  }
}
