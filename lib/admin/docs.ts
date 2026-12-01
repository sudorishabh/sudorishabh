import { BRAND, ICONS } from '@/content/icons';
import type { DocDef, Field, ListField } from './schema';

/*
  Every file the admin panel edits, in sidebar order. Adding a content file
  means adding an entry here; the editor, validation and dashboard follow.
*/

const SLUG = { re: /^[a-z0-9]+(?:-[a-z0-9]+)*$/, message: 'Lowercase letters, numbers and single dashes only.' };
const YEAR = new Date().getFullYear();
const today = () => new Date().toISOString().slice(0, 10);
const s = (v: unknown) => (typeof v === 'string' ? v : '');

const stackField: Field = { key: 'stack', label: 'Stack', type: 'tags', hint: 'Tools used here. Hovering one in the Stack section names this place.' };
const logoField: Field = { key: 'logo', label: 'Logo', type: 'image', folder: 'logos', hint: 'Square image. Falls back to initials.' };

const jobs: ListField = {
  key: 'jobs',
  label: 'Jobs',
  type: 'list',
  addLabel: 'Add job',
  itemLabel: (j) => [s(j.role), s(j.company)].filter(Boolean).join(' · ') || 'New job',
  itemMeta: (j) => s(j.period),
  newItem: () => ({ period: '', role: '', company: '', stack: [], summary: '' }),
  fields: [
    { key: 'role', label: 'Role', type: 'text', required: true, half: true },
    { key: 'company', label: 'Company', type: 'text', required: true, half: true },
    { key: 'period', label: 'Period', type: 'text', required: true, half: true, placeholder: '2024 — now' },
    { key: 'current', label: 'Current role', type: 'bool', omitFalse: true, half: true },
    { key: 'summary', label: 'Summary', type: 'textarea', required: true },
    stackField,
    logoField,
  ],
};

const education: ListField = {
  key: 'education',
  label: 'Education',
  type: 'list',
  addLabel: 'Add school',
  itemLabel: (e) => s(e.school) || 'New school',
  itemMeta: (e) => [s(e.degree), s(e.period)].filter(Boolean).join(' · '),
  newItem: () => ({ period: '', degree: '', school: '', short: '', stack: [], note: '' }),
  fields: [
    { key: 'school', label: 'School', type: 'text', required: true, half: true },
    { key: 'short', label: 'Short name', type: 'text', required: true, half: true, hint: 'Used in tight spots, e.g. “IIT D”.' },
    { key: 'degree', label: 'Degree', type: 'text', required: true, half: true },
    { key: 'period', label: 'Period', type: 'text', required: true, half: true, placeholder: '2018 — 2022' },
    { key: 'note', label: 'Note', type: 'textarea', keepEmpty: true },
    stackField,
    logoField,
  ],
};

const achievements: ListField = {
  key: 'achievements',
  label: 'Certifications & talks',
  type: 'list',
  addLabel: 'Add achievement',
  itemLabel: (a) => s(a.title) || 'New achievement',
  itemMeta: (a) => [s(a.issuer), s(a.year)].filter(Boolean).join(' · '),
  newItem: () => ({ title: '', issuer: '', year: String(YEAR) }),
  fields: [
    { key: 'title', label: 'Title', type: 'text', required: true },
    { key: 'issuer', label: 'Issuer', type: 'text', required: true, half: true },
    { key: 'year', label: 'Year', type: 'text', required: true, half: true },
  ],
};

const SCRAP_TYPES = ['photo', 'sketch', 'thought', 'note', 'quote', 'link', 'music'] as const;
const is =
  (...types: string[]) =>
  (scrap: Record<string, unknown>) =>
    types.includes(s(scrap.type));

export const DOCS: DocDef[] = [
  {
    id: 'profile',
    label: 'Profile',
    description: 'Your name, intro, contact details and the lines around the site.',
    file: 'content/data/profile.json',
    icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0',
    root: {
      kind: 'object',
      fields: [
        { key: 'name', label: 'Name', type: 'text', required: true, half: true },
        { key: 'initials', label: 'Initials', type: 'text', required: true, half: true },
        { key: 'role', label: 'Role', type: 'text', required: true, half: true },
        { key: 'focusLine', label: 'Focus line', type: 'text', required: true, half: true },
        { key: 'intro', label: 'Intro', type: 'textarea', required: true, hint: 'One or two sentences under your name. Also the site description.' },
        { key: 'photo', label: 'Portrait', type: 'image', folder: '', hint: '4:5. Without one, your initials are shown.' },
        { key: 'matrixText', label: 'Dot-matrix text', type: 'text', keepEmpty: true, hint: 'Drawn in the hero. Empty uses your name.', half: true },
        { key: 'availability', label: 'Availability', type: 'text', half: true, placeholder: 'Available from March' },
        { key: 'location', label: 'Location', type: 'text', required: true, half: true },
        { key: 'email', label: 'Email', type: 'email', required: true, half: true },
        { key: 'timezone', label: 'Time zone', type: 'text', required: true, half: true, placeholder: 'Asia/Kolkata', hint: 'IANA name; drives the local clock.' },
        { key: 'tzLabel', label: 'Time zone label', type: 'text', required: true, half: true, placeholder: 'IST' },
        { key: 'resumeUrl', label: 'Résumé link', type: 'url', required: true, half: true, hint: '#cv opens the résumé built from this data, or link a PDF.' },
        { key: 'site', label: 'Domain', type: 'text', required: true, half: true, placeholder: 'example.com' },
        { key: 'contactNote', label: 'Contact note', type: 'textarea', required: true, hint: 'The line above the contact links.' },
        { key: 'signoff', label: 'Footer sign-off', type: 'text', required: true },
      ],
    },
  },
  {
    id: 'socials',
    label: 'Socials',
    description: 'Profile links in the hero, footer and command menu.',
    file: 'content/data/socials.json',
    icon: 'M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1',
    root: {
      kind: 'list',
      list: {
        addLabel: 'Add link',
        itemLabel: (l) => s(l.label) || 'New link',
        itemMeta: (l) => s(l.href),
        newItem: () => ({ label: '', href: 'https://', icon: 'github' }),
        fields: [
          { key: 'label', label: 'Label', type: 'text', required: true, half: true },
          { key: 'icon', label: 'Icon', type: 'select', required: true, half: true, options: Object.keys(BRAND) },
          { key: 'href', label: 'Link', type: 'url', required: true },
        ],
      },
    },
  },
  {
    id: 'skills',
    label: 'Stack',
    description: 'Tools grouped by category. Core tools render brighter.',
    file: 'content/data/skills.json',
    icon: ICONS.skills,
    root: {
      kind: 'list',
      list: {
        addLabel: 'Add category',
        itemLabel: (g) => s(g.category) || 'New category',
        itemMeta: (g) => (Array.isArray(g.items) ? g.items.map((i) => s((i as { name?: unknown }).name)).join(', ') : ''),
        newItem: () => ({ category: '', items: [] }),
        fields: [
          { key: 'category', label: 'Category', type: 'text', required: true },
          {
            key: 'items',
            label: 'Tools',
            type: 'list',
            addLabel: 'Add tool',
            itemLabel: (i) => s(i.name) || 'New tool',
            itemMeta: (i) => [i.core ? 'core' : '', i.since ? `since ${i.since}` : ''].filter(Boolean).join(' · '),
            newItem: () => ({ name: '' }),
            fields: [
              { key: 'name', label: 'Name', type: 'text', required: true, half: true },
              { key: 'since', label: 'Using since', type: 'number', min: 1980, max: YEAR, half: true, hint: 'Year. The timeline appears once every tool has one.' },
              { key: 'core', label: 'Daily driver', type: 'bool', omitFalse: true },
            ],
          },
        ],
      },
    },
  },
  {
    id: 'projects',
    label: 'Work',
    description: 'Projects with a preview, gallery and links.',
    file: 'content/data/projects.json',
    icon: ICONS.work,
    root: {
      kind: 'list',
      list: {
        addLabel: 'Add project',
        itemLabel: (p) => s(p.title) || 'New project',
        itemMeta: (p) => [p.draft ? 'Draft' : '', s(p.kind), s(p.year)].filter(Boolean).join(' · '),
        newItem: () => ({ id: '', title: '', year: String(YEAR), kind: '', description: '', tech: [], domain: '', tone: 1, layout: 'editor', shots: [] }),
        fields: [
          { key: 'title', label: 'Title', type: 'text', required: true, half: true },
          { key: 'id', label: 'ID', type: 'text', required: true, half: true, pattern: SLUG, unique: true, slugFrom: 'title', hint: 'Short slug, e.g. “my-app”.' },
          { key: 'kind', label: 'Kind', type: 'text', required: true, half: true, placeholder: 'Side project' },
          { key: 'year', label: 'Year', type: 'text', required: true, half: true },
          { key: 'description', label: 'Description', type: 'textarea', required: true },
          { key: 'draft', label: 'Draft', type: 'bool', omitFalse: true, hint: 'Saved here but hidden on the site.' },
          { key: 'tech', label: 'Tech', type: 'tags', placeholder: 'Add a tool and press Enter' },
          { key: 'live', label: 'Live URL', type: 'url', half: true },
          { key: 'repo', label: 'Repository', type: 'url', half: true },
          { key: 'domain', label: 'Domain shown', type: 'text', required: true, half: true, placeholder: 'example.com' },
          { key: 'tone', label: 'Colour', type: 'tone', half: true },
          { key: 'layout', label: 'Illustration', type: 'select', required: true, half: true, options: ['editor', 'dashboard', 'terminal', 'mobile', 'chat'], hint: 'Drawn until you set an image.' },
          {
            key: 'term',
            label: 'Terminal lines',
            type: 'group',
            optional: true,
            hint: 'Text in the terminal illustration. Empty lines keep their defaults.',
            showIf: (p) => p.layout === 'terminal',
            fields: [
              { key: 'cwd', label: 'Directory', type: 'text', half: true, placeholder: '~/my-app' },
              { key: 'command', label: 'First command', type: 'text', half: true, placeholder: 'pnpm install' },
              { key: 'output', label: 'Output', type: 'text', placeholder: '↳ resolving dependencies' },
              { key: 'result', label: 'Result (after ✓)', type: 'text', half: true, placeholder: 'build complete' },
              { key: 'resultValue', label: 'Result value', type: 'text', half: true },
              { key: 'command2', label: 'Second command', type: 'text', placeholder: 'pnpm start' },
              { key: 'status', label: 'Status (after ▸)', type: 'text', half: true, placeholder: 'ready on' },
              { key: 'statusValue', label: 'Status value', type: 'text', half: true, placeholder: 'Your domain' },
            ],
          },
          { key: 'logo', label: 'App icon', type: 'image', folder: 'projects', half: true },
          { key: 'image', label: 'Cover image', type: 'image', folder: 'projects' },
          {
            key: 'shots',
            label: 'Gallery',
            type: 'list',
            addLabel: 'Add slide',
            hint: 'The first slide uses the cover image or illustration.',
            itemLabel: (sh, i) => s(sh.caption) || `Slide ${i + 1}`,
            itemMeta: (sh) => s(sh.image),
            newItem: () => ({ caption: '' }),
            fields: [
              { key: 'caption', label: 'Caption', type: 'text', required: true },
              { key: 'image', label: 'Image', type: 'image', folder: 'projects' },
            ],
          },
        ],
      },
    },
  },
  {
    id: 'experience',
    label: 'Experience',
    description: 'Jobs, education and certifications. The section appears once any exist.',
    file: 'content/data/experience.json',
    icon: ICONS.experience,
    root: { kind: 'object', fields: [jobs, education, achievements] },
  },
  {
    id: 'github',
    label: 'Open source',
    description: 'GitHub account, pinned repositories and language mix. The contribution graph loads live.',
    file: 'content/data/github.json',
    icon: ICONS.opensource,
    root: {
      kind: 'object',
      passthrough: true,
      fields: [
        { key: 'username', label: 'Username', type: 'text', required: true, half: true },
        { key: 'url', label: 'Profile URL', type: 'url', required: true, half: true },
        { key: 'repos', label: 'Public repos', type: 'number', min: 0, half: true },
        { key: 'prsMerged', label: 'PRs merged', type: 'number', min: 0, half: true },
        {
          key: 'pinned',
          label: 'Pinned repositories',
          type: 'list',
          addLabel: 'Add repository',
          hint: 'The Open source section appears once one is pinned.',
          itemLabel: (r) => s(r.name) || 'New repository',
          itemMeta: (r) => s(r.lang),
          newItem: () => ({ name: '', desc: '', lang: '', stars: 0, forks: 0 }),
          fields: [
            { key: 'name', label: 'Name', type: 'text', required: true, half: true },
            { key: 'lang', label: 'Language', type: 'text', required: true, half: true },
            { key: 'desc', label: 'Description', type: 'textarea', required: true },
            { key: 'stars', label: 'Stars', type: 'number', required: true, min: 0, half: true },
            { key: 'forks', label: 'Forks', type: 'number', required: true, min: 0, half: true },
            { key: 'href', label: 'Link', type: 'url' },
          ],
        },
        {
          key: 'languages',
          label: 'Languages',
          type: 'list',
          addLabel: 'Add language',
          itemLabel: (l) => s(l.name) || 'New language',
          itemMeta: (l) => (l.pct !== undefined && l.pct !== '' ? `${l.pct}%` : ''),
          newItem: () => ({ name: '', pct: 0 }),
          fields: [
            { key: 'name', label: 'Language', type: 'text', required: true, half: true },
            { key: 'pct', label: 'Share (%)', type: 'number', required: true, min: 0, max: 100, step: 0.1, half: true },
          ],
        },
      ],
    },
  },
  {
    id: 'now',
    label: 'Now',
    description: 'What you’re up to at the moment.',
    file: 'content/data/now.json',
    icon: ICONS.activity,
    root: {
      kind: 'object',
      nullable: { onLabel: 'Show the Now panel', offLabel: 'Hide the Now panel', empty: () => ({ updated: today(), items: [] }) },
      fields: [
        { key: 'updated', label: 'Last updated', type: 'date', required: true, half: true },
        {
          key: 'items',
          label: 'Items',
          type: 'list',
          addLabel: 'Add item',
          itemLabel: (i) => s(i.label) || 'New item',
          itemMeta: (i) => s(i.text),
          newItem: () => ({ label: '', text: '' }),
          fields: [
            { key: 'label', label: 'Label', type: 'text', required: true, placeholder: 'Building' },
            { key: 'text', label: 'Text', type: 'textarea', required: true },
          ],
        },
      ],
    },
  },
  {
    id: 'notes',
    label: 'Writing',
    description: 'Notes published at /writing. The latest four also appear on the portfolio.',
    file: 'content/data/notes.json',
    icon: ICONS.writing,
    root: {
      kind: 'object',
      fields: [
        {
          key: 'notes',
          label: 'Notes',
          type: 'list',
          addLabel: 'New note',
          itemLabel: (n) => s(n.title) || 'Untitled note',
          itemMeta: (n) => [n.draft ? 'Draft' : '', s(n.date), s(n.tag)].filter(Boolean).join(' · '),
          newItem: () => ({ slug: '', title: '', date: today(), read: 3, tag: '', excerpt: '', body: [['p', '']] }),
          fields: [
            { key: 'title', label: 'Title', type: 'text', required: true },
            { key: 'slug', label: 'Slug', type: 'text', required: true, half: true, pattern: SLUG, unique: true, slugFrom: 'title', hint: 'The URL: /writing/<slug>.' },
            { key: 'date', label: 'Date', type: 'date', required: true, half: true },
            {
              key: 'tag',
              label: 'Topic',
              type: 'text',
              required: true,
              half: true,
              suggest: (root) => ((root as { tags?: { name?: string }[] })?.tags ?? []).map((t) => s(t.name)).filter(Boolean),
            },
            { key: 'read', label: 'Read time (min)', type: 'number', required: true, min: 1, max: 120, half: true },
            { key: 'excerpt', label: 'Excerpt', type: 'textarea', required: true, hint: 'One line that makes someone want to read the rest.' },
            { key: 'draft', label: 'Draft', type: 'bool', omitFalse: true, hint: 'Saved here but hidden on the site.' },
            { key: 'body', label: 'Body', type: 'blocks', required: true, hint: 'Wrap inline code in `backticks`.' },
          ],
        },
        {
          key: 'tags',
          label: 'Topics',
          type: 'list',
          addLabel: 'Add topic',
          hint: 'Topic colours. Topics not listed use colour 4.',
          itemLabel: (t) => s(t.name) || 'New topic',
          newItem: () => ({ name: '', tone: 4 }),
          fields: [
            { key: 'name', label: 'Name', type: 'text', required: true, half: true, unique: true },
            { key: 'tone', label: 'Colour', type: 'tone', half: true },
          ],
        },
      ],
    },
  },
  {
    id: 'scraps',
    label: 'Scraps',
    description: 'Photos, thoughts, quotes, links and music on /scraps.',
    file: 'content/data/scraps.json',
    icon: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
    root: {
      kind: 'list',
      list: {
        addLabel: 'Add scrap',
        itemLabel: (sc) => s(sc.caption) || s(sc.title) || s(sc.text) || 'New scrap',
        itemMeta: (sc) => [sc.draft ? 'Draft' : '', s(sc.type), s(sc.date)].filter(Boolean).join(' · '),
        newItem: () => ({ id: `s${Date.now().toString(36)}`, type: 'thought', date: today(), text: '' }),
        fields: [
          { key: 'type', label: 'Type', type: 'select', required: true, half: true, options: SCRAP_TYPES },
          { key: 'date', label: 'Date', type: 'date', required: true, half: true },
          { key: 'id', label: 'ID', type: 'text', required: true, unique: true, pattern: { re: /^[a-z0-9-]+$/, message: 'Lowercase letters, numbers and dashes.' }, half: true },
          // photo / sketch
          { key: 'src', label: 'Image', type: 'image', folder: 'scraps', required: true, showIf: is('photo', 'sketch') },
          { key: 'caption', label: 'Caption', type: 'text', half: true, showIf: is('photo', 'sketch') },
          { key: 'place', label: 'Place', type: 'text', half: true, showIf: is('photo', 'sketch') },
          { key: 'ratio', label: 'Aspect ratio', type: 'text', half: true, placeholder: '4/5', pattern: { re: /^\d+(?:\.\d+)?\/\d+(?:\.\d+)?$/, message: 'Width/height, e.g. 4/5.' }, showIf: is('photo', 'sketch') },
          // thought / quote
          { key: 'text', label: 'Text', type: 'textarea', required: true, showIf: is('thought', 'quote') },
          { key: 'by', label: 'Said by', type: 'text', required: true, showIf: is('quote') },
          // note / link / music
          { key: 'title', label: 'Title', type: 'text', required: true, showIf: is('note', 'link', 'music') },
          { key: 'artist', label: 'Artist', type: 'text', required: true, half: true, showIf: is('music') },
          { key: 'art', label: 'Album art', type: 'image', folder: 'scraps', showIf: is('music') },
          { key: 'url', label: 'Link', type: 'url', required: true, showIf: is('link') },
          { key: 'url', label: 'Listen link', type: 'url', showIf: is('music') },
          { key: 'body', label: 'Body', type: 'lines', required: true, hint: 'Separate paragraphs with a blank line.', showIf: is('note') },
          { key: 'note', label: 'Note', type: 'textarea', showIf: is('link', 'music') },
          { key: 'draft', label: 'Draft', type: 'bool', omitFalse: true, hint: 'Saved here but hidden on the site.' },
        ],
      },
    },
  },
  {
    id: 'ask',
    label: 'Ask',
    description: 'Suggested questions under “Ask my portfolio”.',
    file: 'content/data/ask.json',
    icon: ICONS.ask,
    root: {
      kind: 'list',
      list: {
        addLabel: 'Add question',
        itemLabel: (q) => s(q.text) || 'New question',
        newItem: () => ({ text: '' }),
        fields: [{ key: 'text', label: 'Question', type: 'text', required: true, unique: true, hint: 'Keep it answerable from what’s on the site.' }],
      },
    },
  },
  {
    id: 'settings',
    label: 'Settings',
    description: 'Palette, default theme, background and page options.',
    file: 'content/data/settings.json',
    icon: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z',
    root: {
      kind: 'object',
      fields: [
        { key: 'palette', label: 'Palette', type: 'select', required: true, half: true, options: ['spectrum', 'sunset', 'ocean', 'candy'] },
        { key: 'defaultTheme', label: 'Default theme', type: 'select', required: true, half: true, options: ['dark', 'light'], hint: 'For first-time visitors.' },
        { key: 'surface', label: 'Surfaces', type: 'select', required: true, half: true, options: ['neutral', 'tinted'], hint: 'Tinted shifts greys toward the palette.' },
        { key: 'background', label: 'Hero background', type: 'select', required: true, half: true, options: ['aurora', 'grid', 'plain'] },
        { key: 'logos', label: 'Tech logos', type: 'select', required: true, half: true, options: ['brand', 'mono'] },
        { key: 'heroAlign', label: 'Hero alignment', type: 'select', required: true, half: true, options: ['left', 'center'] },
        { key: 'scrollReveal', label: 'Entrance and scroll animations', type: 'bool' },
        {
          key: 'writing',
          label: 'Writing',
          type: 'group',
          fields: [
            { key: 'showExcerpts', label: 'Show excerpts in the index', type: 'bool' },
            { key: 'groupByYear', label: 'Group the index by year', type: 'bool' },
            { key: 'readerSize', label: 'Reader text size', type: 'select', required: true, options: ['regular', 'large'] },
          ],
        },
        {
          key: 'scraps',
          label: 'Scraps',
          type: 'group',
          fields: [
            { key: 'layout', label: 'Layout', type: 'select', required: true, half: true, options: ['wall', 'board'] },
            { key: 'tilt', label: 'Board tilt (°)', type: 'number', required: true, min: 0, max: 10, step: 0.5, half: true },
          ],
        },
      ],
    },
  },
];

export const docById = (id: string): DocDef | undefined => DOCS.find((d) => d.id === id);
