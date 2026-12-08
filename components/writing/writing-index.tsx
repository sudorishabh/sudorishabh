'use client';

import Link from 'next/link';
import { useState } from 'react';
import { noteHref, SORTED_NOTES, TAGS, tagTone, usedTags, type Note } from '@/content/notes';
import { site } from '@/lib/config';
import { fmtDate, fmtLongDate } from '@/lib/utils';
import { ArrowUpRight, Icon } from '@/components/icons';

const MONO = 'font-mono text-[11px] leading-[1.4] font-medium';
const FIRST_YEAR = SORTED_NOTES[SORTED_NOTES.length - 1]?.date.slice(0, 4);
const RAINBOW = 'conic-gradient(var(--c1),var(--c2),var(--c3),var(--c4),var(--c5),var(--c1))';

export function TagDot({ tag }: { tag: string }) {
  return (
    <span
      aria-hidden='true'
      className='size-1.5 rounded-full'
      style={{ background: `var(--c${tagTone(tag)})` }}
    />
  );
}

function NoteRow({ n }: { n: Note }) {
  return (
    <li className='border-t border-line'>
      <Link
        href={noteHref(n)}
        className='-mx-3 grid grid-cols-[56px_minmax(0,1fr)_auto] items-baseline gap-x-[18px] gap-y-1 rounded-xl px-3 py-[18px] transition-colors duration-200 hover:bg-c5/8'>
        <span className='font-mono text-[11.5px] leading-[1.6] font-medium whitespace-nowrap text-fg-subtle'>{fmtDate(n.date, true)}</span>
        <span className='flex min-w-0 flex-col gap-[5px]'>
          <span className='text-[17px] leading-[1.4] font-medium tracking-[-0.02em] text-pretty text-fg'>{n.title}</span>
          {site.writing.showExcerpts && <span className='text-[14.5px] leading-[1.6] text-pretty text-fg-muted'>{n.excerpt}</span>}
          <span className={`inline-flex items-center gap-1.5 ${MONO} text-fg-subtle`}>
            <TagDot tag={n.tag} />
            {n.tag}
          </span>
        </span>
        <span className='font-mono text-[11.5px] leading-[1.6] font-medium whitespace-nowrap text-fg-subtle'>{n.read} min</span>
      </Link>
    </li>
  );
}

function Featured({ n }: { n: Note }) {
  return (
    <Link
      href={noteHref(n)}
      className='mt-6 flex flex-col gap-3 rounded-[18px] border border-line-strong p-[clamp(20px,3.4vw,28px)] [transition:border-color_.25s_ease,transform_.35s_cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:border-[color-mix(in_oklch,var(--c5)_55%,var(--line-strong))]'
      style={{ background: 'radial-gradient(120% 140% at 0% 0%,var(--c5-soft),transparent 60%),var(--surface)' }}>
      <span className={`flex flex-wrap items-center gap-x-3.5 gap-y-1.5 ${MONO} text-fg-subtle`}>
        <span className='text-c5'>Latest</span>
        <span className='inline-flex items-center gap-1.5'>
          <TagDot tag={n.tag} />
          {n.tag}
        </span>
        <span>{fmtLongDate(n.date)}</span>
        <span>{n.read} min</span>
      </span>
      <span className='text-[length:clamp(24px,3.6vw,30px)] leading-[1.15] font-medium tracking-[-0.035em] text-balance text-fg'>{n.title}</span>
      <span className='max-w-[58ch] text-[15.5px] leading-[1.65] text-pretty text-fg-muted'>{n.excerpt}</span>
      <span className='mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-fg'>
        Read note
        <Icon
          d='M5 12h14M13 6l6 6-6 6'
          size={13}
          style={{ color: 'var(--c5)' }}
        />
      </span>
    </Link>
  );
}

/** Notes index: intro, topic filters, the latest note featured, the rest grouped by year. */
export function WritingIndex() {
  const [tag, setTag] = useState('All');
  const list = tag === 'All' ? SORTED_NOTES : SORTED_NOTES.filter((n) => n.tag === tag);
  const featured = tag === 'All' && list.length ? list[0] : null;
  const rest = featured ? list.slice(1) : list;
  const byYear = site.writing.groupByYear;
  const groups: { year: string; rows: Note[] }[] = [];
  rest.forEach((n) => {
    const y = byYear ? n.date.slice(0, 4) : '';
    const last = groups[groups.length - 1];
    if (!last || last.year !== y) groups.push({ year: y, rows: [n] });
    else last.rows.push(n);
  });
  const tags = usedTags();
  const filters = tags.length > 1 ? ['All', ...tags] : [];

  return (
    <>
      <section
        aria-labelledby='writing-title'
        className='flex max-w-[620px] flex-col gap-[18px] pt-[clamp(40px,9vh,88px)] pb-9'>
        <h1
          id='writing-title'
          className='text-[length:clamp(44px,7vw,72px)] leading-none font-medium tracking-[-0.045em]'>
          Writing<em className='font-serif font-normal tracking-[-0.02em] text-c5 italic'>.</em>
        </h1>
        <p className='text-[length:clamp(16.5px,2.2vw,18px)] leading-[1.65] text-pretty text-fg-muted'>
          Notes on building product interfaces and the systems behind them — usually written right after I’ve learned something the hard way.
        </p>
        {SORTED_NOTES.length > 0 && (
          <div className={`flex flex-wrap items-center gap-x-[18px] gap-y-2 ${MONO} text-fg-subtle`}>
            <span>
              {SORTED_NOTES.length} {SORTED_NOTES.length === 1 ? 'note' : 'notes'} · since {FIRST_YEAR}
            </span>
            <a
              href='/writing/rss.xml'
              className='inline-flex items-center gap-1 text-fg-muted transition-colors duration-200 hover:text-fg'>
              RSS
              <ArrowUpRight />
            </a>
          </div>
        )}
      </section>

      {SORTED_NOTES.length === 0 && (
        <p className='rounded-[18px] border border-dashed border-line-strong px-6 py-10 text-center text-[15px] text-fg-muted'>
          The first note is on its way. Check back soon.
        </p>
      )}

      {filters.length > 0 && (
        <div
          role='group'
          aria-label='Filter by topic'
          className='-ml-[11px] flex flex-wrap gap-0.5'>
          {filters.map((t) => {
            const on = tag === t;
            const k = TAGS[t];
            const count = t === 'All' ? SORTED_NOTES.length : SORTED_NOTES.filter((n) => n.tag === t).length;
            return (
              <button
                key={t}
                type='button'
                aria-pressed={on}
                onClick={() => setTag(t)}
                className={`inline-flex h-[30px] items-center gap-[7px] rounded-full px-[11px] text-[13.5px] transition-colors duration-200 hover:text-fg ${on ? 'text-fg' : 'text-fg-subtle'}`}
                style={{ background: on ? (k ? `var(--c${k}-soft)` : 'var(--surface-2)') : 'transparent' }}>
                <span
                  aria-hidden='true'
                  className='size-[7px] flex-none rounded-full'
                  style={{ background: k ? `var(--c${k})` : RAINBOW }}
                />
                {t}
                <span className='font-mono text-[10px] leading-none font-medium text-fg-subtle'>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {featured && <Featured n={featured} />}

      {groups.map((g) => (
        <section
          key={g.year || 'all'}
          className='mt-11'>
          {byYear && (
            <h2 className={`flex items-center gap-3.5 pb-2.5 ${MONO} tracking-[0.06em] text-fg-subtle`}>
              <span className='text-fg'>{g.year}</span>
              <span
                aria-hidden='true'
                className='h-px flex-1 bg-line'
              />
              <span>
                {g.rows.length} {g.rows.length === 1 ? 'note' : 'notes'}
              </span>
            </h2>
          )}
          <ol className='flex flex-col border-b border-line'>
            {g.rows.map((n) => (
              <NoteRow
                key={n.slug}
                n={n}
              />
            ))}
          </ol>
        </section>
      ))}
    </>
  );
}
