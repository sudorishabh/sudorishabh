/** One day of a GitHub contribution calendar. */
export interface ContributionDay {
  /** YYYY-MM-DD */
  date: string;
  count: number;
  /** GitHub's own 0–4 intensity, relative to the account's busiest days. Derived from `count` when absent. */
  level?: number;
}

export interface ContribCell {
  lvl: number;
  text: string;
}

export interface Contrib {
  /** 53 weeks × 7 days, column-major; null for days after the last one in the data. */
  cells: (ContribCell | null)[];
  total: number;
  best: number;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day = (s: string) => new Date(s + 'T00:00:00');
const levelFor = (n: number) => (n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4);

/**
 * Lays a contribution calendar out as GitHub does: 53 weekly columns ending
 * on the last day in the data. Anchoring to the data rather than "today"
 * keeps the server render and the browser in agreement. Returns null without
 * data — the hero never shows invented activity.
 */
export function buildContrib(days: ContributionDay[] | null | undefined): Contrib | null {
  if (!days?.length) return null;
  const byDate = new Map(days.map((d) => [d.date, d]));
  const last = days.reduce((a, b) => (b.date > a ? b.date : a), days[0].date);
  const end = day(last);
  const start = new Date(end);
  start.setDate(start.getDate() - 364 - end.getDay());
  const fmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  const cells: (ContribCell | null)[] = [];
  let total = 0;
  let run = 0;
  let best = 0;
  for (let w = 0; w < 53; w++) {
    for (let d = 0; d < 7; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + w * 7 + d);
      if (date > end) {
        cells.push(null);
        continue;
      }
      const entry = byDate.get(iso(date));
      const n = entry?.count ?? 0;
      total += n;
      run = n ? run + 1 : 0;
      if (run > best) best = run;
      const lvl = Math.max(0, Math.min(4, entry?.level ?? levelFor(n)));
      cells.push({ lvl, text: `${fmt.format(date)} · ${n === 0 ? 'No' : n} contribution${n === 1 ? '' : 's'}` });
    }
  }
  return { cells, total, best };
}

/** The line under the hero matrix when nothing is hovered. */
export const matrixCaption = (c: Contrib | null): string =>
  c ? `${c.total.toLocaleString('en-US')} contributions in the last year — one dot per day` : 'Move through the name — click to scatter it';
