'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { latestNotes, noteHref } from '@/content/notes';
import { github, now, profile, projects, skills, socials } from '@/content/portfolio';
import { SCRAPS } from '@/content/scraps';
import { SECTIONS } from '@/content/sections';
import { ICONS } from '@/content/icons';
import { useTheme } from '@/lib/theme/provider';
import { compact, fmtDate, fmtTime, isExternal, stripUrl } from '@/lib/utils';
import { Icon } from '@/components/icons';

interface Cmd {
  group: string;
  label: string;
  hint: string;
  icon: string;
  tone?: string;
  keywords?: string;
  /** Scrolls the page — don't restore focus to the trigger afterwards. */
  moves?: boolean;
  /** Keep the menu open after running. */
  stay?: boolean;
  run: () => void;
}

interface TermLine {
  pre?: string;
  k?: string;
  v?: string;
  c?: string;
}

export interface PaletteActions {
  goTo: (id: string) => void;
  copyEmail: () => void;
  /** Opens the printable résumé; omit to leave it out of the menu. */
  openCV?: () => void;
  /** Ask my portfolio; omit when it isn't configured. */
  ask?: (q: string) => void;
  focusAsk?: () => void;
}

const FIRST = profile.name.split(' ')[0].toLowerCase();
const termSections = () => [...(now ? ['now'] : []), ...SECTIONS.map((s) => s.id)];

function termCommands(cv: boolean, ask: boolean): string[] {
  return ['help', ...(ask ? ['ask'] : []), 'whoami', 'ls', 'cd', 'cat', 'open', 'now', 'stack', 'repos', 'notes', ...(cv ? ['cv'] : []), 'email', 'theme', 'date', 'clear', 'exit'];
}

function termHelp(cv: boolean, ask: boolean): [string, string][] {
  return [
    ...(ask ? ([['ask <question>', 'ask my portfolio anything']] as [string, string][]) : []),
    ['whoami', 'who you’re talking to'],
    ['ls', 'list sections and projects'],
    ['cd <section>', 'jump to a section'],
    ['cat <project>', 'project details'],
    ['open <name>', 'open a project or profile'],
    ['now', 'what I’m up to'],
    ['stack', 'tools by category'],
    ['repos', 'pinned repositories'],
    ['notes', 'latest writing'],
    ...(cv ? ([['cv', 'printable résumé']] as [string, string][]) : []),
    ['email', 'copy my email'],
    ['theme', 'toggle light / dark'],
    ['date', 'my local time'],
    ['clear · exit', ''],
  ];
}

const BANNER: TermLine[] = [{ v: `${FIRST}-os 1.0 — type help to see commands, exit to leave`, c: 'var(--fg-subtle)' }, { v: '' }];

function termArgs(cmd: string, cv: boolean): string[] {
  const ids = projects.map((p) => p.id);
  if (cmd === 'cd') return termSections();
  if (cmd === 'cat') return ids;
  if (cmd === 'open') return [...ids, ...socials.map((s) => s.label.toLowerCase()), ...(cv ? ['cv'] : [])];
  if (cmd === 'theme') return ['light', 'dark'];
  return [];
}

interface Props {
  /** 'term' opens straight into the terminal (backtick key or typing ">"). */
  mode: 'menu' | 'term';
  onClose: (restoreFocus?: boolean) => void;
  actions: PaletteActions;
}

/**
 * ⌘K command menu with a small terminal easter egg. Mounted only while open,
 * so every opening starts from a clean query.
 */
export function CommandPalette({ mode, onClose, actions }: Props) {
  const { theme, dark, toggle } = useTheme();
  const router = useRouter();
  const cv = !!actions.openCV;
  const canAsk = !!actions.ask;
  const [query, setQuery] = useState('');
  const [sel, setSel] = useState(0);
  const [term, setTerm] = useState(mode === 'term');
  const [lines, setLines] = useState<TermLine[]>(mode === 'term' ? BANNER : []);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hi, setHi] = useState(-1);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const outRef = useRef<HTMLDivElement>(null);

  const openLink = (href: string) => (isExternal(href) ? window.open(href, '_blank', 'noopener') : router.push(href));

  const enterTerm = (initial = '') => {
    setTerm(true);
    setQuery('');
    setInput(initial);
    setHi(-1);
    setLines((l) => (l.length ? l : BANNER));
  };

  useLayoutEffect(() => {
    panelRef.current?.animate([{ opacity: 0, transform: 'translateY(-6px) scale(0.985)' }, { opacity: 1, transform: 'none' }], {
      duration: 200,
      easing: 'cubic-bezier(.2,.7,.2,1)',
    });
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [term]);

  useEffect(() => {
    const o = outRef.current;
    if (o) o.scrollTop = o.scrollHeight;
  }, [lines, term]);

  const commands: Cmd[] = [];
  if (!term) {
    SECTIONS.forEach((s) =>
      commands.push({ group: 'Sections', label: s.label, hint: '', icon: ICONS[s.id], tone: `var(--c${s.tone})`, moves: true, run: () => actions.goTo(s.id) }),
    );
    if (now) commands.push({ group: 'Sections', label: 'Now', hint: '', icon: ICONS.activity, moves: true, run: () => actions.goTo('now') });
    projects.forEach((p) =>
      commands.push({
        group: 'Projects',
        label: p.title,
        hint: p.year,
        icon: ICONS.work,
        tone: `var(--c${p.tone || 1})`,
        keywords: p.tech.join(' ') + ' ' + p.kind,
        moves: true,
        run: () => actions.goTo('project-' + p.id),
      }),
    );
    latestNotes(4).forEach((n) =>
      commands.push({ group: 'Writing', label: n.title, hint: n.read + ' min', icon: ICONS.writing, tone: 'var(--c5)', run: () => router.push(noteHref(n)) }),
    );
    if (actions.focusAsk) {
      const focusAsk = actions.focusAsk;
      commands.push({
        group: 'Actions',
        label: 'Ask my portfolio',
        hint: '',
        icon: ICONS.ask,
        tone: 'var(--accent)',
        keywords: 'ai chat question claude',
        moves: true,
        run: () => {
          actions.goTo('ask');
          window.setTimeout(focusAsk, 450);
        },
      });
    }
    commands.push({ group: 'Actions', label: 'Terminal', hint: '>', icon: ICONS.terminal, keywords: 'shell console cli command line', stay: true, run: () => enterTerm() });
    commands.push({ group: 'Actions', label: 'Copy email', hint: profile.email, icon: ICONS.copy, keywords: 'mail contact', run: actions.copyEmail });
    commands.push({ group: 'Actions', label: dark ? 'Light theme' : 'Dark theme', hint: '', icon: dark ? ICONS.sun : ICONS.moon, keywords: 'mode appearance theme', run: () => toggle() });
    socials.forEach((s) => commands.push({ group: 'Actions', label: 'Open ' + s.label, hint: isExternal(s.href) ? '↗' : '', icon: ICONS.external, run: () => openLink(s.href) }));
    if (SCRAPS.length)
      commands.push({ group: 'Actions', label: 'Scraps', hint: 'photos & notes', icon: ICONS.external, keywords: 'gallery notes thoughts photos', run: () => router.push('/scraps') });
    if (actions.openCV) commands.push({ group: 'Actions', label: 'Résumé', hint: 'printable', icon: ICONS.cv, keywords: 'cv resume print pdf', run: actions.openCV });
  }
  const q = query.trim().toLowerCase();
  const filtered = q ? commands.filter((c) => `${c.label} ${c.group} ${c.keywords || ''}`.toLowerCase().includes(q)) : commands;
  // Anything longer than a word or two can go straight to Ask.
  if (actions.ask && q.length >= 3) {
    const ask = actions.ask;
    const question = query.trim();
    filtered.push({
      group: 'Ask my portfolio',
      label: `“${question}”`,
      hint: '↵',
      icon: ICONS.ask,
      tone: 'var(--accent)',
      moves: true,
      run: () => {
        actions.goTo('ask');
        ask(question);
      },
    });
  }
  const active = Math.max(0, Math.min(sel, filtered.length - 1));

  useEffect(() => {
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !el) return;
    if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop - 28;
    else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 6;
  }, [sel]);

  const runCmd = (c: Cmd) => {
    if (c.stay) {
      c.run();
      return;
    }
    onClose(!c.moves);
    window.setTimeout(c.run, 30);
  };

  const onQuery = (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    if (v.charAt(0) === '>') {
      enterTerm(v.slice(1).trim());
      return;
    }
    setQuery(v);
    setSel(0);
  };

  const onMenuKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    const n = filtered.length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!n) return;
      const d = e.key === 'ArrowDown' ? 1 : -1;
      setSel((s) => (Math.min(s, n - 1) + d + n) % n);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const c = filtered[active];
      if (c) runCmd(c);
    }
  };

  /* ── Terminal ── */
  const completeTerm = () => {
    const v = input;
    const sp = v.indexOf(' ');
    const head = sp < 0 ? '' : v.slice(0, sp + 1);
    const tail = (sp < 0 ? v : v.slice(sp + 1)).toLowerCase();
    const opts = sp < 0 ? termCommands(cv, canAsk) : termArgs(v.slice(0, sp).toLowerCase(), cv);
    const m = opts.filter((o) => o.indexOf(tail) === 0);
    if (m.length === 1) setInput(head + m[0] + (sp < 0 && termArgs(m[0], cv).length ? ' ' : ''));
    else if (m.length > 1) setLines((l) => [...l, { pre: '$', v, c: 'var(--fg)' }, { v: m.join('   ') }]);
  };

  const runTerm = (raw: string) => {
    const P = profile;
    const cmd = raw.trim();
    const L: TermLine[] = [{ pre: '$', v: cmd, c: 'var(--fg)' }];
    const o = (v: string, c?: string | null, k?: string) => L.push({ v, c: c ?? undefined, k });
    const parts = cmd.split(/\s+/);
    const name = (parts[0] || '').toLowerCase();
    const arg = parts.slice(1).join(' ').toLowerCase();
    const sub = 'var(--fg-subtle)';
    const err = 'var(--c1)';
    const ok = 'var(--c3)';
    const proj = arg ? projects.find((p) => p.id.indexOf(arg) === 0 || p.title.toLowerCase().indexOf(arg) === 0) : undefined;
    let after: (() => void) | null = null;
    let clear = false;
    let close = false;

    switch (name) {
      case '':
        break;
      case 'help':
        termHelp(cv, canAsk).forEach(([k, v]) => o(v, null, k));
        o('');
        o('tab completes · ↑ ↓ history · esc closes', sub);
        break;
      case 'ask': {
        const question = cmd.slice(name.length).trim();
        if (!actions.ask) o(`command not found: ${name} — try help`, err);
        else if (!question) o('usage: ask <question>', err);
        else {
          const ask = actions.ask;
          close = true;
          after = () => {
            actions.goTo('ask');
            ask(question);
          };
        }
        break;
      }
      case 'whoami':
        o(`${P.name} — ${P.role}`, 'var(--fg)');
        o(`${P.focusLine} · ${P.location}`);
        if (P.availability) o(P.availability, ok);
        break;
      case 'ls':
        o(termSections().join('  '), null, 'sections/');
        o(projects.map((p) => p.id).join('  '), null, 'projects/');
        break;
      case 'cd': {
        const id =
          !arg || arg === '~' || arg === '/'
            ? 'top'
            : termSections().find((x) => x.indexOf(arg) === 0) || SECTIONS.find((x) => x.label.toLowerCase().indexOf(arg) === 0)?.id;
        if (id) {
          close = true;
          after = () => actions.goTo(id);
        } else o(`cd: no such section: ${arg} — try ls`, err);
        break;
      }
      case 'cat':
        if (!proj) {
          o(arg ? `cat: ${arg}: no such project — try ls` : 'usage: cat <project>', err);
          break;
        }
        o(`${proj.title} · ${proj.kind} · ${proj.year}`, 'var(--fg)');
        o(proj.description);
        o(proj.tech.join(', '), null, 'stack');
        if (proj.domain) o(proj.domain, null, 'live');
        if (proj.repo) o(stripUrl(proj.repo), null, 'source');
        break;
      case 'open': {
        const soc = socials.find((x) => x.label.toLowerCase() === arg);
        const url = proj ? proj.live || proj.repo : soc?.href;
        if (cv && (arg === 'cv' || arg === 'resume')) {
          close = true;
          after = actions.openCV ?? null;
        } else if (url) {
          if (isExternal(url)) {
            o(`opening ${stripUrl(url)} ↗`, sub);
            window.open(url, '_blank', 'noopener');
          } else {
            close = true;
            after = () => router.push(url);
          }
        } else {
          const names = [...socials.map((s) => s.label.toLowerCase()), ...(cv ? ['cv'] : [])].join(' | ');
          o(arg ? `open: nothing called ${arg}` : `usage: open <project | ${names}>`, err);
        }
        break;
      }
      case 'now':
        if (now) {
          now.items.forEach((n) => o(n.text, null, n.label.toLowerCase()));
          o('updated ' + fmtDate(now.updated), sub);
        } else o('nothing posted yet — check back soon', sub);
        break;
      case 'stack':
        skills.forEach((c) => o(c.items.map((i) => i.name).join(', '), null, c.category.toLowerCase().split(' ')[0]));
        break;
      case 'repos':
        if (github.pinned.length) github.pinned.forEach((r) => o(`★ ${compact(r.stars)}  ${r.desc}`, null, r.name));
        else o(`no pinned repos yet — try open github`, sub);
        break;
      case 'notes':
      case 'writing':
        if (latestNotes(1).length) latestNotes(4).forEach((n) => o(n.title, null, fmtDate(n.date, true)));
        else o('no notes yet — the first one is on its way', sub);
        break;
      case 'cv':
      case 'resume':
        if (actions.openCV) {
          close = true;
          after = actions.openCV;
        } else o(`command not found: ${name} — try help`, err);
        break;
      case 'email':
      case 'contact':
        actions.copyEmail();
        o(`copied ${P.email} to clipboard`, ok);
        break;
      case 'theme': {
        const want = arg === 'light' || arg === 'dark' ? arg : theme === 'dark' ? 'light' : 'dark';
        if (want !== theme) after = () => toggle();
        o('theme → ' + want, sub);
        break;
      }
      case 'date':
      case 'time':
        o(`${fmtTime(new Date(), P.timezone, P.tzLabel)} in ${P.location}`, 'var(--fg)');
        break;
      case 'echo':
        o(parts.slice(1).join(' '));
        break;
      case 'clear':
        clear = true;
        break;
      case 'exit':
      case 'quit':
        close = true;
        break;
      case 'sudo':
        if (/hire/.test(arg)) {
          o('[sudo] password for visitor: ••••••••', sub);
          o('access granted — drafting an email…', ok);
          after = () => {
            window.location.href = `mailto:${P.email}?subject=${encodeURIComponent('Let’s work together')}`;
          };
        } else o(`visitor is not in the sudoers file. try: sudo hire-${FIRST}`, err);
        break;
      case 'rm':
        o('rm: permission denied. the portfolio stays.', err);
        break;
      case 'vim':
      case 'vi':
      case 'nano':
      case 'emacs':
        o('no editors here — this portfolio is read-only. type exit to leave.', sub);
        break;
      case 'hi':
      case 'hey':
      case 'hello':
        o('hey — type help to see what I can do.');
        break;
      default:
        o(`command not found: ${name} — try help`, err);
    }

    setLines((l) => (clear ? [] : [...l, ...L].slice(-240)));
    setInput('');
    setHi(-1);
    setHist((h) => (cmd && h[h.length - 1] !== cmd ? [...h, cmd].slice(-50) : h));
    if (close) onClose(!after);
    if (after) window.setTimeout(after, close ? 60 : 0);
  };

  const onTermKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    const k = e.key;
    if (k === 'Enter') {
      e.preventDefault();
      runTerm(input);
    } else if (k === 'ArrowUp' || k === 'ArrowDown') {
      e.preventDefault();
      if (!hist.length) return;
      let i = (hi < 0 ? hist.length : hi) + (k === 'ArrowUp' ? -1 : 1);
      if (i >= hist.length) {
        setHi(-1);
        setInput('');
      } else {
        i = Math.max(0, i);
        setHi(i);
        setInput(hist[i]);
      }
    } else if (k === 'Tab') {
      e.preventDefault();
      completeTerm();
    } else if (k === 'Backspace' && !input) {
      e.preventDefault();
      setTerm(false);
      setQuery('');
    } else if (e.ctrlKey && (k === 'l' || k === 'L')) {
      e.preventDefault();
      setLines([]);
    }
  };

  const focusTerm = () => {
    if (String(window.getSelection() || '')) return;
    inputRef.current?.focus({ preventScroll: true });
  };

  const kbd =
    'inline-grid h-[18px] flex-none place-items-center rounded-[4px] border border-line-strong px-[5px] font-mono text-[10px] leading-none font-medium text-fg-subtle';

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose(true);
      }}
      className='fixed inset-0 z-[80] flex items-start justify-center bg-[rgba(6,6,7,0.5)] px-3.5 pt-[min(16vh,140px)] pb-3.5 backdrop-blur-[6px]'>
      <div
        ref={panelRef}
        role='dialog'
        aria-modal='true'
        aria-label='Command menu'
        className='w-full overflow-hidden rounded-[14px] border border-line-strong bg-surface shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)] [transition:max-width_.3s_cubic-bezier(.2,.8,.2,1)]'
        style={{ maxWidth: term ? 640 : 520 }}>
        {!term ? (
          <>
            <div className='flex h-12 items-center gap-2.5 border-b border-line px-3.5'>
              <svg
                width='15'
                height='15'
                viewBox='0 0 24 24'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.7'
                strokeLinecap='round'
                aria-hidden='true'
                className='flex-none text-fg-subtle'>
                <circle
                  cx='11'
                  cy='11'
                  r='6.5'
                />
                <path d='m16 16 4 4' />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={onQuery}
                onKeyDown={onMenuKey}
                type='text'
                role='combobox'
                aria-expanded='true'
                aria-controls='pf-cmd-list'
                aria-activedescendant={filtered.length ? `pf-cmd-${active}` : undefined}
                aria-label='Search sections, projects and actions'
                placeholder='Jump to…  or type > for a terminal'
                autoComplete='off'
                spellCheck={false}
                className='h-full min-w-0 flex-1 border-0 bg-transparent text-[14.5px] text-fg outline-none'
              />
              <kbd className={kbd}>esc</kbd>
            </div>
            <ul
              ref={listRef}
              id='pf-cmd-list'
              role='listbox'
              aria-label='Results'
              className='max-h-[min(50vh,340px)] overflow-y-auto p-1.5'>
              {filtered.map((c, i) => {
                const on = i === active;
                const header = i === 0 || filtered[i - 1].group !== c.group;
                return [
                  header && (
                    <li
                      key={'h-' + c.group}
                      role='presentation'
                      className='px-2.5 pt-2.5 pb-[5px] text-[11.5px] font-medium text-fg-subtle'>
                      {c.group}
                    </li>
                  ),
                  <li
                    key={c.group + c.label}
                    id={`pf-cmd-${i}`}
                    role='option'
                    aria-selected={on}
                    onClick={() => runCmd(c)}
                    onMouseMove={() => sel !== i && setSel(i)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 ${on ? 'bg-surface-2 text-fg' : 'text-fg-muted'}`}>
                    <Icon
                      d={c.icon}
                      size={14}
                      strokeWidth={1.7}
                      className='flex-none'
                      style={{ color: c.tone || (on ? 'var(--accent)' : 'var(--fg-subtle)') }}
                    />
                    <span className='min-w-0 flex-1 truncate text-[13.5px]'>{c.label}</span>
                    <span className='flex-none font-mono text-[10.5px] leading-none font-medium text-fg-subtle'>{c.hint}</span>
                  </li>,
                ];
              })}
              {filtered.length === 0 && (
                <li
                  role='presentation'
                  className='px-2.5 py-6 text-center text-[13.5px] text-fg-subtle'>
                  No matches for “{query}”
                </li>
              )}
            </ul>
          </>
        ) : (
          <>
            <div className='flex h-10 items-center gap-2.5 border-b border-line px-3.5'>
              <span
                aria-hidden='true'
                className='flex flex-none gap-1.5'>
                <span className='size-[9px] rounded-full bg-c1' />
                <span className='size-[9px] rounded-full bg-c2' />
                <span className='size-[9px] rounded-full bg-c3' />
              </span>
              <p className='min-w-0 flex-1 text-center font-mono text-[11.5px] leading-none font-medium text-fg-subtle'>visitor@{FIRST} — zsh</p>
              <kbd className={kbd}>esc</kbd>
            </div>
            <div
              ref={outRef}
              onClick={focusTerm}
              className='h-[min(52vh,360px)] cursor-text overflow-y-auto px-4 pt-3 pb-3.5 font-mono text-[12.5px] leading-[1.7]'>
              <ul
                role='log'
                aria-live='polite'
                aria-label='Terminal output'
                className='flex flex-col'>
                {lines.map((l, i) => (
                  <li
                    key={i}
                    className='flex min-h-[1.7em] min-w-0 gap-2.5 [overflow-wrap:anywhere] whitespace-pre-wrap'
                    style={{ color: l.c || 'var(--fg-muted)' }}>
                    {l.pre && <span className='flex-none text-accent'>{l.pre}</span>}
                    {l.k && <span className='w-[15ch] flex-none text-fg'>{l.k}</span>}
                    <span className='min-w-0 flex-1'>{l.v || ''}</span>
                  </li>
                ))}
              </ul>
              <div className='flex items-center gap-2.5'>
                <span
                  aria-hidden='true'
                  className='flex-none text-accent'>
                  $
                </span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    setHi(-1);
                  }}
                  onKeyDown={onTermKey}
                  type='text'
                  aria-label='Terminal command'
                  autoComplete='off'
                  spellCheck={false}
                  autoCapitalize='off'
                  className='h-[22px] min-w-0 flex-1 border-0 bg-transparent text-fg caret-accent outline-none'
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
