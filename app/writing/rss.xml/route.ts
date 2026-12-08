import { noteHref, SORTED_NOTES } from '@/content/notes';
import { profile } from '@/content/portfolio';

export const dynamic = 'force-static';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 feed of every note, built once at deploy time. */
export function GET() {
  const origin = `https://${profile.site}`;
  const items = SORTED_NOTES.map((n) => {
    const url = origin + noteHref(n);
    return `<item><title>${escape(n.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(n.date + 'T00:00:00Z').toUTCString()}</pubDate><category>${escape(n.tag)}</category><description>${escape(n.excerpt)}</description></item>`;
  }).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escape(`Writing — ${profile.name}`)}</title><link>${origin}/writing</link><description>${escape(`Notes by ${profile.name}`)}</description><language>en</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
