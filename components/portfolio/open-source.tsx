'use client';

import { github } from '@/content/portfolio';
import { sectionNumber } from '@/content/sections';
import { TECH } from '@/content/icons';
import type { Contrib } from '@/lib/contrib';
import { useContrib } from '@/lib/contrib-context';
import { logoFor } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { compact } from '@/lib/utils';
import { ArrowUpRight } from '@/components/icons';
import { MONO_LABEL, SectionHeader, Segs } from '@/components/section-header';

/** One sentence from whichever stats exist; null when there are none. */
function summary(contrib: Contrib | null): string | null {
  const parts: string[] = [];
  if (contrib) parts.push(`${contrib.total.toLocaleString('en-US')} contributions in the last year, a ${contrib.best}-day longest streak`);
  if (github.prsMerged && github.repos) parts.push(`${github.prsMerged} merged pull requests across ${github.repos} public repos`);
  else if (github.repos) parts.push(`${github.repos} public repos`);
  if (!parts.length) return null;
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}` : parts[0];
  return text.charAt(0).toUpperCase() + text.slice(1) + '.';
}

function StarIcon() {
  return (
    <svg
      width='12'
      height='12'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
      strokeLinejoin='round'
      aria-hidden='true'>
      <path d='M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.9l-5.25 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z' />
    </svg>
  );
}

function ForkIcon() {
  return (
    <svg
      width='12'
      height='12'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.8'
      strokeLinecap='round'
      aria-hidden='true'>
      <path d='M7 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM17 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM12 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM7 7v1a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V7M12 11v6' />
    </svg>
  );
}

export function OpenSource() {
  const { dark } = useTheme();
  const text = summary(useContrib());
  const langs = github.languages.map((l) => ({ ...l, color: TECH[l.name] ? logoFor(l.name, dark).lc : 'var(--fg-subtle)' }));

  return (
    <section
      id='opensource'
      aria-labelledby='oss-title'
      className='scroll-mt-6 pt-24'>
      <div className='flex flex-col gap-5'>
        <SectionHeader
          n={sectionNumber('opensource')}
          tone={3}
          id='oss-title'
          title='Open source'>
          <a
            href={github.url}
            target='_blank'
            rel='noopener noreferrer'
            className={`inline-flex flex-none items-center gap-1 ${MONO_LABEL} text-fg-muted transition-colors duration-200 hover:text-fg`}>
            @{github.username}
            <ArrowUpRight />
          </a>
        </SectionHeader>
        {text && (
          <p
            data-reveal=''
            className='max-w-[62ch] text-[15px] leading-[1.7] text-pretty text-fg-muted'>
            <Segs text={text} />
          </p>
        )}
        {langs.length > 0 && (
          <div
            data-reveal=''
            className='flex flex-col gap-2.5'>
            <div
              role='img'
              aria-label={'Languages: ' + langs.map((l) => `${l.name} ${l.pct}%`).join(', ')}
              className='flex h-1.5 gap-[3px]'>
              {langs.map((l) => (
                <span
                  key={l.name}
                  className='min-w-1 rounded-full'
                  style={{ flex: l.pct, background: l.color }}
                />
              ))}
            </div>
            <ul
              aria-hidden='true'
              className='flex flex-wrap gap-x-[18px] gap-y-1 font-mono text-[11px] leading-[1.6] font-medium text-fg-subtle'>
              {langs.map((l) => (
                <li
                  key={l.name}
                  className='inline-flex items-center gap-1.5'>
                  <span
                    className='size-[7px] rounded-full'
                    style={{ background: l.color }}
                  />
                  <span className='text-fg-muted'>{l.name}</span>
                  {l.pct}%
                </li>
              ))}
            </ul>
          </div>
        )}
        <ul
          aria-label='Pinned repositories'
          className='grid grid-cols-[repeat(auto-fill,minmax(min(100%,300px),1fr))] gap-3'>
          {github.pinned.map((r) => (
            <li
              key={r.name}
              data-reveal=''
              className='flex min-w-0'>
              <a
                href={r.href || `${github.url}/${r.name}`}
                target='_blank'
                rel='noopener noreferrer'
                aria-label={`${github.username}/${r.name} on GitHub (opens in a new tab)`}
                className='flex min-w-0 flex-1 flex-col gap-2.5 rounded-[14px] border border-line-strong bg-surface px-4 pt-4 pb-3.5 [transition:border-color_.25s_ease,transform_.35s_cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:border-[color-mix(in_oklch,var(--c3)_60%,var(--line-strong))]'>
                <span className='flex min-w-0 items-center gap-2'>
                  <svg
                    width='15'
                    height='15'
                    viewBox='0 0 24 24'
                    fill='none'
                    stroke='var(--c3)'
                    strokeWidth='1.7'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    aria-hidden='true'
                    className='flex-none'>
                    <path d='M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15ZM5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3' />
                  </svg>
                  <span className='min-w-0 truncate text-[14px] text-fg-subtle'>
                    {github.username}/<span className='font-medium text-fg'>{r.name}</span>
                  </span>
                  <span
                    aria-hidden='true'
                    className='ml-auto grid flex-none text-fg-subtle'>
                    <ArrowUpRight />
                  </span>
                </span>
                <span className='flex-1 text-[13.5px] leading-[1.55] text-pretty text-fg-muted'>{r.desc}</span>
                <span className='flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[11.5px] leading-none font-medium text-fg-subtle'>
                  <span className='inline-flex items-center gap-1.5'>
                    <span
                      className='size-2 rounded-full'
                      style={{ background: logoFor(r.lang, dark).lc }}
                    />
                    {r.lang}
                  </span>
                  <span className='inline-flex items-center gap-[5px]'>
                    <StarIcon />
                    {compact(r.stars)}
                  </span>
                  <span className='inline-flex items-center gap-[5px]'>
                    <ForkIcon />
                    {r.forks}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
