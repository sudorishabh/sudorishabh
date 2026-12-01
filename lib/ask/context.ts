import { achievements, contactNote, education, experience, github, now, profile, projects, skills } from '@/content/portfolio';
import { latestNotes } from '@/content/notes';
import { hasSection } from '@/content/sections';

/*
  "Ask my portfolio" answers from the page's own content. The whole site is
  small enough to fit in one prompt, so every section becomes an entry with
  an id; the model cites the ids it used and the panel turns them into
  links back to the section. Isomorphic: the server builds the prompt from
  it and the client uses it to label sources.
*/

export interface AskEntry {
  id: string;
  /** Source chip text. */
  label: string;
  /** Element id the chip scrolls to. */
  target: string;
  /** Chip dot colour. */
  tone: string;
  text: string;
}

const slug = (x: string) =>
  x
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

const sentence = (x: string | undefined) => {
  const t = (x ?? '').trim();
  return !t ? '' : /[.!?]$/.test(t) ? t : `${t}.`;
};

function build(): AskEntry[] {
  const out: AskEntry[] = [];
  const add = (id: string, label: string, target: string, tone: string, ...parts: (string | undefined)[]) => {
    const text = parts.map(sentence).filter(Boolean).join(' ');
    if (text) out.push({ id, label, target, tone, text });
  };

  add('profile', 'About', 'top', 'var(--accent)', `${profile.name}, ${profile.role}, based in ${profile.location}`, profile.focusLine, profile.intro);

  if (now?.items.length) add('now', 'Now', 'now', 'var(--accent)', `Updated ${now.updated}`, ...now.items.map((n) => `${n.label}: ${n.text}`));

  if (hasSection('skills'))
    add(
      'stack',
      'Stack',
      'skills',
      'var(--c1)',
      ...skills.map(
        (g) => `${g.category}: ${g.items.map((i) => [i.name, i.since ? `since ${i.since}` : '', i.core ? 'daily driver' : ''].filter(Boolean).join(', ')).join('; ')}`,
      ),
    );

  for (const p of projects)
    add(
      `project:${p.id}`,
      p.title,
      `project-${p.id}`,
      `var(--c${p.tone || 2})`,
      `${p.title} (${p.kind}, ${p.year}): ${p.description}`,
      p.tech.length ? `Built with ${p.tech.join(', ')}` : '',
      p.live ? `Live at ${p.live}` : '',
      p.repo ? `Source: ${p.repo}` : '',
    );

  if (hasSection('opensource'))
    add(
      'oss',
      'Open source',
      'opensource',
      'var(--c3)',
      `GitHub: ${github.url}`,
      github.repos !== undefined ? `${github.repos} public repositories` : '',
      github.prsMerged !== undefined ? `${github.prsMerged} merged pull requests` : '',
      `Pinned: ${github.pinned.map((r) => `${r.name}: ${r.desc} (${r.lang}, ${r.stars} stars)`).join('; ')}`,
      github.languages.length ? `Languages: ${github.languages.map((l) => `${l.name} ${l.pct}%`).join(', ')}` : '',
    );

  for (const j of experience)
    add(`exp:${slug(j.company)}`, j.company, 'experience', 'var(--c4)', `${j.period}: ${j.role} at ${j.company}`, j.summary, j.stack.length ? `Stack: ${j.stack.join(', ')}` : '');
  for (const e of education) add(`edu:${slug(e.short || e.school)}`, e.short || 'Education', 'experience', 'var(--c4)', `${e.period}: ${e.degree}, ${e.school}`, e.note);
  if (achievements.length) add('awards', 'Certifications', 'experience', 'var(--c4)', achievements.map((a) => `${a.title}, ${a.issuer}, ${a.year}`).join('; '));

  for (const n of latestNotes(4)) add(`note:${n.slug}`, n.title, 'writing', 'var(--c5)', `"${n.title}" (${n.date}, ${n.read} min read): ${n.excerpt}`);

  add('contact', 'Contact', 'contact', 'var(--c1)', profile.availability, contactNote, `Email: ${profile.email}`, `Time zone: ${profile.tzLabel}`);
  return out;
}

export const ASK_ENTRIES: AskEntry[] = build();

export const ASK_BY_ID: Record<string, AskEntry> = Object.fromEntries(ASK_ENTRIES.map((e) => [e.id, e]));
