export const reducedMotion = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Parses a YYYY-MM-DD date at local midnight, so the day never shifts with the timezone. */
const day = (iso: string) => new Date(iso + 'T00:00:00');

export function fmtDate(iso: string, short = false): string {
  try {
    const opts: Intl.DateTimeFormatOptions = short ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' };
    return new Intl.DateTimeFormat('en-GB', opts).format(day(iso));
  } catch {
    return iso;
  }
}

export function fmtLongDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(day(iso));
  } catch {
    return iso;
  }
}

export function fmtTime(d: Date, timeZone: string, label: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone }).format(d) + ' ' + label;
  } catch {
    return '';
  }
}

export const compact = (n: number): string =>
  n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(n);

export const stripUrl = (u: string): string => u.replace(/^https?:\/\/(www\.)?/, '');

/** Links that leave the site: open in a new tab, never through the router. */
export const isExternal = (href: string): boolean => /^https?:/.test(href);

export const pad2 = (n: number): string => String(n).padStart(2, '0');

/** Newest first, for anything carrying an ISO `date`. */
export const byDateDesc = <T extends { date: string }>(a: T, b: T): number => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0);

export interface Seg {
  t: string;
  num: boolean;
}

const NUM_RE = /(?<![\w.])₹?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?:k|ms|s|%|\+)?(?![\w])/g;

/** Splits copy into text and number runs so numbers can count up when scrolled into view. */
export function segs(text: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  for (const m of text.matchAll(NUM_RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ t: text.slice(last, i), num: false });
    out.push({ t: m[0], num: true });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last), num: false });
  return out;
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } catch {
      /* clipboard unavailable */
    }
    ta.remove();
  }
}
