import scrapsData from './data/scraps.json';

/*
 * Scraps — photos, thoughts, quotes, links and music, shown on /scraps.
 * Add them in any order; they're sorted newest-first by date. The footer and
 * command menu link here once the first one exists.
 *
 * photo / sketch: set `src` to an image in /public/images (e.g. '/images/scraps/fog.webp'); `ratio` = tile shape.
 * music: optional `art` for the album cover, optional `url` to listen.
 *
 * Stored in content/data/scraps.json (edit at /admin/scraps). Example entries:
 *   { id: 's01', type: 'thought', date: '2026-12-01', text: 'A short line worth keeping.' },
 *   { id: 's02', type: 'photo', date: '2026-12-02', caption: 'Morning fog.', place: 'Dehradun', ratio: '4/5', src: '/images/scraps/fog.webp' },
 *   { id: 's03', type: 'quote', date: '2026-12-03', text: 'Simplicity is prerequisite for reliability.', by: 'Edsger W. Dijkstra' },
 *   { id: 's04', type: 'link', date: '2026-12-04', title: 'Local-first software', url: 'https://www.inkandswitch.com/local-first/', note: 'Why it matters.' },
 */

export type ScrapType = 'photo' | 'sketch' | 'thought' | 'note' | 'quote' | 'link' | 'music';

export interface Scrap {
  id: string;
  type: ScrapType;
  /** YYYY-MM-DD */
  date: string;
  text?: string;
  by?: string;
  caption?: string;
  place?: string;
  /** Tile aspect ratio for photos and sketches, e.g. '4/5'. */
  ratio?: string;
  src?: string;
  title?: string;
  artist?: string;
  art?: string;
  note?: string;
  url?: string;
  body?: string[];
  /** Kept in the admin panel but left off the wall. */
  draft?: boolean;
}

export const SCRAPS: Scrap[] = (scrapsData as Scrap[]).filter((s) => !s.draft);

export const SORTED_SCRAPS: Scrap[] = [...SCRAPS].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
