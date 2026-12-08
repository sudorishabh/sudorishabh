'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { noteHref, SORTED_NOTES, tagTone, WRITING_URL, type Note } from '@/content/notes';
import { profile } from '@/content/portfolio';
import { site } from '@/lib/config';
import { copyText, fmtLongDate } from '@/lib/utils';
import { ArrowLeft } from '@/components/icons';

const MONO = 'font-mono text-[11px] leading-[1.4] font-medium';
const NAV_CARD =
  'flex flex-col gap-1.5 rounded-[14px] border border-line-strong bg-surface px-[18px] py-4 transition-[border-color] duration-[250ms] hover:border-[color-mix(in_oklch,var(--c5)_55%,var(--line-strong))]';

/** Splits text on `backticks` into plain and inline-code runs. */
function InlineCode({ text }: { text: string }) {
  return (
    <>
      {text
        .split('`')
        .map((t, i) => ({ t, code: i % 2 === 1, i }))
        .filter((x) => x.t)
        .map((x) =>
          x.code ? (
            <code
              key={x.i}
              className='rounded-[5px] bg-surface-2 px-1.5 py-px font-mono text-[0.86em] leading-none font-normal text-fg'>
              {x.t}
            </code>
          ) : (
            <span key={x.i}>{x.t}</span>
          ),
        )}
    </>
  );
}

/** Thin bar along the top edge tracking how far through the note the reader is. */
function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const bar = barRef.current;
      if (!bar) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${(max > 0 ? Math.min(1, window.scrollY / max) : 0).toFixed(4)})`;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <div
      ref={barRef}
      aria-hidden='true'
      className='fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-c5'
      style={{ transform: 'scaleX(0)' }}
    />
  );
}

export function Article({ note }: { note: Note }) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [copiedCode, setCopiedCode] = useState(-1);
  const timers = useRef({ link: 0, code: 0 });
  const idx = SORTED_NOTES.findIndex((n) => n.slug === note.slug);
  const older = SORTED_NOTES[idx + 1];
  const newer = idx > 0 ? SORTED_NOTES[idx - 1] : undefined;
  const k = tagTone(note.tag);
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent('Re: ' + note.title)}`;

  useEffect(() => {
    const t = timers.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') router.push(WRITING_URL);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t.link);
      clearTimeout(t.code);
    };
  }, [router]);

  const copyLink = () => {
    copyText(window.location.href);
    setCopied(true);
    clearTimeout(timers.current.link);
    timers.current.link = window.setTimeout(() => setCopied(false), 1800);
  };
  const copyCode = (text: string, i: number) => {
    copyText(text);
    setCopiedCode(i);
    clearTimeout(timers.current.code);
    timers.current.code = window.setTimeout(() => setCopiedCode(-1), 1600);
  };

  return (
    <article
      aria-labelledby='note-title'
      className='mx-auto max-w-[680px] pt-[clamp(24px,5vh,48px)]'>
      <ReadingProgress />
      <Link
        href={WRITING_URL}
        className='inline-flex items-center gap-1.5 font-mono text-[11.5px] leading-[1.4] font-medium text-fg-muted transition-colors duration-200 hover:text-fg'>
        <ArrowLeft
          size={12}
          strokeWidth={2}
        />
        All notes
      </Link>
      <div className='mt-9 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 font-mono text-[11.5px] leading-[1.4] font-medium text-fg-subtle'>
        <span
          className='inline-flex h-[22px] items-center rounded-full px-[9px]'
          style={{ background: `var(--c${k}-soft)`, color: `var(--c${k})` }}>
          {note.tag}
        </span>
        <span>{fmtLongDate(note.date)}</span>
        <span>{note.read} min read</span>
      </div>
      <h1
        id='note-title'
        className='mt-4 text-[length:clamp(32px,5.4vw,48px)] leading-[1.08] font-medium tracking-[-0.04em] text-balance text-fg'>
        {note.title}
      </h1>
      <p className='mt-4 text-[length:clamp(17px,2.3vw,19px)] leading-[1.6] text-pretty text-fg-muted'>{note.excerpt}</p>
      <div
        aria-hidden='true'
        className='my-8 h-px'
        style={{ background: 'linear-gradient(90deg,color-mix(in oklch,var(--c5) 55%,transparent),var(--line) 45%)' }}
      />

      <div
        className='flex flex-col gap-[22px] leading-[1.75]'
        style={{ fontSize: site.writing.readerSize === 'large' ? 19 : 17, color: 'color-mix(in oklch,var(--fg) 86%,var(--bg))' }}>
        {note.body.map((b, i) => {
          switch (b[0]) {
            case 'p':
              return (
                <p
                  key={i}
                  className='text-pretty'>
                  <InlineCode text={b[1]} />
                </p>
              );
            case 'h':
              return (
                <h2
                  key={i}
                  className='mt-[18px] text-[length:clamp(20px,2.8vw,23px)] leading-[1.3] font-medium tracking-[-0.025em] text-fg'>
                  {b[1]}
                </h2>
              );
            case 'code':
              return (
                <figure
                  key={i}
                  className='overflow-hidden rounded-xl border border-line-strong bg-surface'>
                  <figcaption className='flex h-[34px] items-center justify-between gap-3 border-b border-line pr-2 pl-3.5 font-mono text-[11px] leading-none font-medium text-fg-subtle'>
                    <span>{b[1]}</span>
                    <button
                      type='button'
                      onClick={() => copyCode(b[2], i)}
                      className='h-6 rounded-full px-[9px] text-fg-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg'>
                      {copiedCode === i ? 'Copied ✓' : 'Copy'}
                    </button>
                  </figcaption>
                  <pre className='overflow-x-auto px-4 py-3.5 font-mono text-[13px] leading-[1.7] font-normal text-fg [tab-size:2]'>
                    <code>{b[2]}</code>
                  </pre>
                </figure>
              );
            case 'quote':
              return (
                <blockquote
                  key={i}
                  className='my-2 font-serif text-[length:clamp(24px,3.6vw,30px)] leading-[1.25] tracking-[-0.01em] text-balance text-fg italic'>
                  “{b[1]}”
                </blockquote>
              );
            case 'list':
              return (
                <ul
                  key={i}
                  className='flex flex-col gap-2.5'>
                  {b[1].map((item, j) => (
                    <li
                      key={j}
                      className='flex gap-3.5'>
                      <span
                        aria-hidden='true'
                        className='flex-none font-mono text-c5'>
                        —
                      </span>
                      <span className='min-w-0 text-pretty'>
                        <InlineCode text={item} />
                      </span>
                    </li>
                  ))}
                </ul>
              );
            default:
              return null;
          }
        })}
      </div>

      <footer className='mt-14 flex flex-col gap-7 border-t border-line pt-6'>
        <div className='flex flex-wrap items-center justify-between gap-x-4 gap-y-3'>
          <p className='text-[15px] text-fg'>
            Thoughts or corrections? <span className='text-fg-muted'>I read every reply.</span>
          </p>
          <div className='flex flex-wrap items-center gap-2'>
            <a
              href={mailto}
              className='inline-flex h-9 items-center gap-[7px] rounded-full bg-c5 px-[15px] text-[13.5px] font-medium text-[#0A0A0B] transition-opacity duration-200 hover:text-[#0A0A0B] hover:opacity-88'>
              Reply by email
            </a>
            <button
              type='button'
              onClick={copyLink}
              className='inline-flex h-9 items-center rounded-full border border-line-strong px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg'>
              {copied ? 'Link copied ✓' : 'Copy link'}
            </button>
          </div>
        </div>
        {(older || newer) && (
          <nav
            aria-label='More notes'
            className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-3'>
            {older && (
              <Link
                href={noteHref(older)}
                className={NAV_CARD}>
                <span className={`${MONO} text-fg-subtle`}>← Older</span>
                <span className='text-[15px] leading-[1.4] font-medium tracking-[-0.015em] text-pretty text-fg'>{older.title}</span>
              </Link>
            )}
            {newer && (
              <Link
                href={noteHref(newer)}
                className={`${NAV_CARD} items-end text-right`}>
                <span className={`${MONO} text-fg-subtle`}>Newer →</span>
                <span className='text-[15px] leading-[1.4] font-medium tracking-[-0.015em] text-pretty text-fg'>{newer.title}</span>
              </Link>
            )}
          </nav>
        )}
      </footer>
    </article>
  );
}
