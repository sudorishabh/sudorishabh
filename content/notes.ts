import notesData from './data/notes.json';

/*
 * Notes shown on /writing, each at /writing/<slug>. The latest four also
 * appear on the portfolio, which grows a Writing section, dock entry and
 * profile link as soon as the first note exists.
 *
 * Newest-first sorting is automatic.
 * Body blocks: ['p', text]  ['h', heading]  ['code', lang, source]  ['quote', text]  ['list', [items]]
 * Wrap inline code in `backticks`.
 *
 * Stored in content/data/notes.json (edit at /admin/notes). Example entry:
 *   {
 *     slug: 'hello-world', title: 'Hello, world', date: '2026-12-01', read: 3, tag: 'Craft',
 *     excerpt: 'One line that makes someone want to read the rest.',
 *     body: [['p', 'First paragraph.'], ['h', 'A heading'], ['code', 'ts', 'const a = 1']],
 *   },
 */

export type Block = ['p', string] | ['h', string] | ['code', string, string] | ['quote', string] | ['list', string[]];

export interface Note {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  /** Minutes. */
  read: number;
  tag: string;
  excerpt: string;
  body: Block[];
  /** Kept in the admin panel but not published. */
  draft?: boolean;
}

export const WRITING_URL = '/writing';

/** Topic → palette colour (1–5). Topics not listed here use colour 4. */
export const TAGS: Record<string, number> = Object.fromEntries(notesData.tags.map((t) => [t.name, t.tone]));

/** Published notes only; drafts get no page, feed entry or listing. */
export const NOTES: Note[] = (notesData.notes as Note[]).filter((n) => !n.draft);

export const SORTED_NOTES: Note[] = [...NOTES].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export const latestNotes = (n: number): Note[] => SORTED_NOTES.slice(0, n);

export const noteHref = (n: Pick<Note, 'slug'>): string => `${WRITING_URL}/${n.slug}`;

export const tagTone = (tag: string): number => TAGS[tag] ?? 4;

/** Only topics that at least one note uses, in TAGS order. */
export const usedTags = (): string[] => Object.keys(TAGS).filter((t) => NOTES.some((n) => n.tag === t));
