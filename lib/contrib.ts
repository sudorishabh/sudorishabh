import { github } from '@/content/portfolio';

export interface ContribCell {
  lvl: number;
  text: string;
}

export interface Contrib {
  /** 53 weeks × 7 days, column-major; null for days after today. */
  cells: (ContribCell | null)[];
  total: number;
  best: number;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/**
 * Lays a real contribution calendar out as GitHub does: 53 weekly columns
 * ending today. Returns null without data — the hero never shows invented
 * activity.
 */
export function buildContrib(calendar: { date: string; count: number }[] | null): Contrib | null {
  if (!calendar?.length) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - 364 - today.getDay());
  const counts: Record<string, number> = {};
  calendar.forEach((c) => (counts[c.date] = c.count));
  const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const cells: (ContribCell | null)[] = [];
  let total = 0;
  let run = 0;
  let best = 0;
  for (let w = 0; w < 53; w++) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      if (date > today) {
        cells.push(null);
        continue;
      }
      const n = counts[iso(date)] || 0;
      total += n;
      run = n ? run + 1 : 0;
      if (run > best) best = run;
      const lvl = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
      cells.push({ lvl, text: `${fmt.format(date)} · ${n === 0 ? 'No' : n} contribution${n === 1 ? '' : 's'}` });
    }
  }
  return { cells, total, best };
}

export const contrib = buildContrib(github.calendar);
