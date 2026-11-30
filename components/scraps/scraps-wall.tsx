'use client';

/* eslint-disable @next/next/no-img-element -- tiles and lightbox size images by aspect ratio in CSS */
import Link from 'next/link';
import { useEffect, useEffectEvent, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react';
import { SORTED_SCRAPS as SORTED, type Scrap, type ScrapType } from '@/content/scraps';
import { profile, socials } from '@/content/portfolio';
import { site } from '@/lib/config';
import { useScrollLock } from '@/lib/scroll-lock';
import { isExternal, pad2 } from '@/lib/utils';
import { BrandIcon, ChevronLeft, ChevronRight, Icon } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';

const TYPES: Record<ScrapType, { label: string; tone: string }> = {
  photo: { label: 'Photo', tone: 'var(--fg-subtle)' },
  sketch: { label: 'Sketch', tone: 'var(--fg-subtle)' },
  thought: { label: 'Thought', tone: 'var(--c1)' },
  note: { label: 'Note', tone: 'var(--c2)' },
  quote: { label: 'Quote', tone: 'var(--c3)' },
  link: { label: 'Reading', tone: 'var(--c4)' },
  music: { label: 'On repeat', tone: 'var(--c5)' },
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONO = 'font-mono text-[11px] leading-[1.4] font-medium';

const parts = (d: string) => {
  const p = d.split('-').map(Number);
  return { y: p[0], m: MONTHS[(p[1] || 1) - 1], d: p[2] || 1 };
};
/** Year only when it isn't the latest scrap's year: stable across server and client. */
const LATEST_YEAR = SORTED.length ? parts(SORTED[0].date).y : 0;
const shortDate = (d: string) => {
  const p = parts(d);
  return `${p.d} ${p.m}${p.y !== LATEST_YEAR ? ' ' + p.y : ''}`;
};
const fullDate = (d: string) => {
  const p = parts(d);
  return `${p.d} ${p.m} ${p.y}`;
};
const ratioNum = (r?: string) => {
  const p = String(r || '1/1')
    .split('/')
    .map(Number);
  return p[1] ? p[0] / p[1] : 1;
};
const domainOf = (u?: string) => (u || '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
const isVisual = (d: Scrap) => d.type === 'photo' || d.type === 'sketch';
const ariaFor = (d: Scrap) => `${TYPES[d.type].label}: ${d.caption || d.text || d.title || ''}`;

/** Rough relative height, used to balance the masonry columns. */
function est(d: Scrap) {
  if (isVisual(d)) return 1 / ratioNum(d.ratio) + 0.24;
  if (d.type === 'thought') return 0.3 + (d.text?.length ?? 0) * 0.0042;
  if (d.type === 'quote') return 0.38 + (d.text?.length ?? 0) * 0.0042;
  if (d.type === 'note') return 0.8;
  if (d.type === 'link') return 0.62;
  return 0.58;
}

const photoPh = (surface: string) =>
  `radial-gradient(120% 100% at 0% 0%,var(--c4-soft),transparent 62%),radial-gradient(100% 100% at 100% 100%,var(--c1-soft),transparent 60%),${surface}`;
const sketchPh = (size: number) => `radial-gradient(circle,var(--dot) 1px,transparent 1.5px) 0 0/${size}px ${size}px,var(--surface)`;

function MusicNote({ size, strokeWidth }: { size: number; strokeWidth: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={strokeWidth}
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'>
      <path d='M9 18V5l11-2v13' />
      <circle
        cx='6'
        cy='18'
        r='3'
      />
      <circle
        cx='17'
        cy='16'
        r='3'
      />
    </svg>
  );
}

function ScrapCard({ d, i, onOpen }: { d: Scrap; i: number; onOpen: () => void }) {
  const board = site.scraps.layout === 'board';
  const tilt = site.scraps.tilt;
  const T = TYPES[d.type];
  const vis = isVisual(d);
  // Deterministic pseudo-random tilt and tape, so the board looks the same on every load.
  const r = (((i * 7 + 3) % 11) / 10) * 2 - 1;
  const tape = board && (vis || d.type === 'note' || d.type === 'quote') && i % 3 !== 2;

  const style = {
    '--rot': board ? `${(r * tilt).toFixed(2)}deg` : '0deg',
    marginTop: board ? [0, 10, 4, 16, 6][i % 5] : 0,
    padding: vis ? (board ? '10px 10px 14px' : 0) : board ? '20px 20px 22px' : '18px 20px 20px',
    borderRadius: board ? 4 : vis ? 0 : 14,
    background: board
      ? d.type === 'thought'
        ? 'color-mix(in oklch,var(--c1) 20%,var(--card))'
        : vis
          ? 'var(--polaroid)'
          : 'var(--card)'
      : vis
        ? 'transparent'
        : 'var(--surface)',
    boxShadow: board ? 'var(--pin)' : 'none',
  } as CSSProperties;
  const bordered = board || !vis;

  return (
    <div
      role='button'
      tabIndex={0}
      aria-label={ariaFor(d)}
      onClick={onOpen}
      onKeyDown={(e: ReactKeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`relative flex cursor-zoom-in flex-col gap-3 text-left [transform:rotate(var(--rot))] [transition:transform_.5s_cubic-bezier(.2,.8,.2,1),border-color_.2s_ease,box-shadow_.3s_ease] hover:z-[3] hover:[transform:rotate(0deg)_translateY(-3px)] ${bordered ? 'border border-line hover:border-line-strong' : 'border-0'}`}
      style={style}>
      {tape && (
        <span
          aria-hidden='true'
          className='absolute -top-2.5 left-1/2 z-[2] -ml-[34px] h-5 w-[68px] rounded-[2px] backdrop-blur-[3px]'
          style={{ transform: `rotate(${(((i * 5) % 7) - 3) * 2}deg)`, background: 'color-mix(in oklch,var(--fg) 13%,transparent)' }}
        />
      )}

      {vis ? (
        <>
          <div
            className='relative overflow-hidden'
            style={{
              aspectRatio: d.ratio || '1/1',
              borderRadius: board ? 2 : 12,
              background: d.type === 'sketch' ? sketchPh(16) : photoPh(board ? 'var(--bg)' : 'var(--surface-2)'),
            }}>
            <span
              aria-hidden='true'
              className='absolute inset-0 grid place-items-center font-mono text-[11px] leading-none font-medium text-fg-subtle'>
              {T.label}
            </span>
            {d.src && (
              <img
                src={d.src}
                alt={d.caption || ''}
                loading='lazy'
                decoding='async'
                className='absolute inset-0 size-full object-cover'
              />
            )}
          </div>
          <div
            className='flex flex-col gap-[3px]'
            style={{ padding: board ? '4px 4px 0' : '0 2px' }}>
            <p className='text-[13.5px] leading-[1.5] text-pretty text-fg'>{d.caption}</p>
            <p className='font-mono text-[11px] leading-[1.5] font-medium text-fg-subtle'>
              {shortDate(d.date)}
              {d.place ? ' · ' + d.place : ''}
            </p>
          </div>
        </>
      ) : (
        <div className='flex items-center justify-between gap-3 font-mono text-[10.5px] leading-none font-medium text-fg-subtle'>
          <span className='inline-flex items-center gap-[7px]'>
            <span
              className='size-1.5 rounded-full'
              style={{ background: T.tone }}
            />
            {T.label}
          </span>
          <span>{shortDate(d.date)}</span>
        </div>
      )}

      {d.type === 'thought' && <p className='text-[19px] leading-[1.35] font-medium tracking-[-0.025em] text-pretty text-fg'>{d.text}</p>}

      {d.type === 'quote' && (
        <>
          <p className='font-serif text-[24px] leading-[1.22] text-pretty text-fg italic'>“{d.text}”</p>
          <p className='text-[13px] text-fg-muted'>— {d.by}</p>
        </>
      )}

      {d.type === 'note' && (
        <>
          <h3 className='text-[16px] leading-[1.35] font-medium tracking-[-0.015em] text-fg'>{d.title}</h3>
          <p className='line-clamp-4 text-[14px] leading-[1.6] text-pretty text-fg-muted'>{d.body?.[0]}</p>
          <span className='inline-flex items-center gap-[5px] text-[12.5px] font-medium text-fg'>
            Read note
            <Icon
              d='M5 12h14M13 6l6 6-6 6'
              size={12}
            />
          </span>
        </>
      )}

      {d.type === 'link' && (
        <>
          <div className='flex flex-col gap-1'>
            <h3 className='text-[16px] leading-[1.35] font-medium tracking-[-0.015em] text-fg'>{d.title}</h3>
            <p className='font-mono text-[11px] leading-[1.4] font-medium text-c4'>{domainOf(d.url)} ↗</p>
          </div>
          <p className='text-[14px] leading-[1.6] text-pretty text-fg-muted'>{d.note}</p>
        </>
      )}

      {d.type === 'music' && (
        <>
          <div className='flex items-center gap-3'>
            <span
              className='relative grid size-[54px] flex-none place-items-center overflow-hidden rounded-lg text-c5 shadow-[inset_0_0_0_1px_var(--line)]'
              style={{ background: 'radial-gradient(100% 100% at 0% 0%,var(--c5-soft),transparent 70%),var(--surface-2)' }}>
              <MusicNote
                size={18}
                strokeWidth={1.7}
              />
              {d.art && (
                <img
                  src={d.art}
                  alt=''
                  className='absolute inset-0 size-full object-cover'
                />
              )}
            </span>
            <div className='flex min-w-0 flex-col gap-0.5'>
              <span className='text-[15px] font-medium tracking-[-0.015em] text-fg'>{d.title}</span>
              <span className='text-[13px] leading-[1.4] text-fg-muted'>{d.artist}</span>
            </div>
          </div>
          <p className='text-[14px] leading-[1.6] text-pretty text-fg-muted'>{d.note}</p>
        </>
      )}
    </div>
  );
}

const CTA =
  'mt-1.5 inline-flex h-10 items-center gap-[7px] rounded-full px-[17px] text-[14px] font-medium text-[#0A0A0B] transition-opacity duration-200 hover:text-[#0A0A0B] hover:opacity-88';

interface LightboxProps {
  index: number;
  onClose: () => void;
  onStep: (k: number) => void;
  closeRef: RefObject<HTMLButtonElement | null>;
}

function Lightbox({ index, onClose, onStep, closeRef }: LightboxProps) {
  const d = SORTED[index];
  const T = TYPES[d.type];
  const mediaW = `min(100%, 1000px, calc(70vh * ${ratioNum(d.ratio).toFixed(3)}))`;
  const navBtn = 'grid size-9 place-items-center rounded-full border border-line-strong text-fg transition-colors duration-200 hover:bg-surface-2';
  const h2 = 'text-[length:clamp(28px,3.6vw,36px)] leading-[1.15] font-medium tracking-[-0.035em] text-fg';

  return (
    <div
      role='dialog'
      aria-modal='true'
      aria-label={ariaFor(d)}
      className='fixed inset-0 z-[90] flex flex-col bg-bg/93 backdrop-blur-[14px]'>
      <div className='mx-auto flex w-full max-w-[1180px] flex-none flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-6 py-3.5'>
        <p className={`inline-flex items-center gap-2 ${MONO} text-fg-subtle`}>
          <span
            className='size-1.5 rounded-full'
            style={{ background: T.tone }}
          />
          {T.label} · {fullDate(d.date)}
          {d.place ? ' · ' + d.place : ''}
        </p>
        <div className='flex items-center gap-1'>
          <span
            aria-live='polite'
            className='mr-2 font-mono text-[11px] leading-none font-medium text-fg-subtle'>
            {pad2(index + 1)} / {pad2(SORTED.length)}
          </span>
          <button
            type='button'
            onClick={() => onStep(-1)}
            aria-label='Previous scrap'
            className={navBtn}>
            <ChevronLeft />
          </button>
          <button
            type='button'
            onClick={() => onStep(1)}
            aria-label='Next scrap'
            className={navBtn}>
            <ChevronRight />
          </button>
          <button
            ref={closeRef}
            type='button'
            onClick={onClose}
            className='ml-1.5 inline-flex h-9 items-center gap-2 rounded-full bg-fg px-3.5 text-[13px] font-medium text-bg'>
            Close
            <kbd className='font-mono text-[10px] leading-none font-medium opacity-60'>esc</kbd>
          </button>
        </div>
      </div>

      <div
        onClick={(e) => {
          const t = e.target as Node;
          if (t === e.currentTarget || t.parentNode === e.currentTarget) onClose();
        }}
        className='flex min-h-0 flex-1 overflow-y-auto px-6 pt-[clamp(12px,3vh,32px)] pb-[clamp(32px,6vh,64px)]'>
        <div className='m-auto flex w-full flex-col items-center'>
          {isVisual(d) && (
            <figure
              className='flex flex-col gap-4'
              style={{ width: mediaW }}>
              <div
                className='relative w-full overflow-hidden rounded-[14px] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]'
                style={{ aspectRatio: d.ratio || '1/1', background: d.type === 'sketch' ? sketchPh(18) : photoPh('var(--surface-2)') }}>
                {d.src ? (
                  <img
                    src={d.src}
                    alt={d.caption || ''}
                    className='absolute inset-0 size-full object-cover'
                  />
                ) : (
                  <span
                    aria-hidden='true'
                    className='absolute inset-0 grid place-items-center font-mono text-[11px] leading-none font-medium text-fg-subtle'>
                    {T.label}
                  </span>
                )}
              </div>
              <figcaption className='text-[16px] leading-[1.55] text-pretty text-fg'>{d.caption}</figcaption>
            </figure>
          )}

          {d.type === 'thought' && (
            <p className='max-w-[820px] text-center text-[length:clamp(28px,4.6vw,48px)] leading-[1.15] font-medium tracking-[-0.04em] text-balance text-fg'>{d.text}</p>
          )}

          {d.type === 'quote' && (
            <blockquote className='flex max-w-[820px] flex-col items-center gap-[22px] text-center'>
              <p className='font-serif text-[length:clamp(34px,5.4vw,60px)] leading-[1.1] text-balance text-fg italic'>“{d.text}”</p>
              <p className='text-[15px] text-fg-muted'>— {d.by}</p>
            </blockquote>
          )}

          {d.type === 'note' && (
            <article className='flex w-full max-w-[620px] flex-col gap-[18px]'>
              <h2 className={`${h2} text-balance`}>{d.title}</h2>
              {(d.body || []).map((t, k) => (
                <p
                  key={k}
                  className='text-[17px] leading-[1.75] text-pretty text-fg-muted'>
                  {t}
                </p>
              ))}
            </article>
          )}

          {d.type === 'link' && (
            <div className='flex w-full max-w-[620px] flex-col items-start gap-4'>
              <p className='font-mono text-[12px] leading-[1.4] font-medium text-c4'>{domainOf(d.url)}</p>
              <h2 className={`${h2} text-balance`}>{d.title}</h2>
              <p className='text-[17px] leading-[1.7] text-pretty text-fg-muted'>{d.note}</p>
              <a
                href={d.url}
                target='_blank'
                rel='noopener noreferrer'
                className={`${CTA} bg-c4`}>
                Read it
                <Icon
                  d='M7 17 17 7M8 7h9v9'
                  size={12}
                />
              </a>
            </div>
          )}

          {d.type === 'music' && (
            <div className='flex w-full max-w-[720px] flex-wrap items-center gap-x-9 gap-y-7'>
              <span
                className='relative grid aspect-square w-[min(100%,260px)] flex-none place-items-center overflow-hidden rounded-[14px] text-c5 shadow-[inset_0_0_0_1px_var(--line),0_40px_80px_-40px_rgba(0,0,0,0.6)]'
                style={{ background: 'radial-gradient(100% 100% at 0% 0%,var(--c5-soft),transparent 70%),var(--surface-2)' }}>
                <MusicNote
                  size={40}
                  strokeWidth={1.4}
                />
                {d.art && (
                  <img
                    src={d.art}
                    alt={`${d.title} album art`}
                    className='absolute inset-0 size-full object-cover'
                  />
                )}
              </span>
              <div className='flex min-w-0 flex-[1_1_260px] flex-col gap-2'>
                <h2 className={h2}>{d.title}</h2>
                <p className='text-[16px] text-fg-muted'>{d.artist}</p>
                <p className='mt-2.5 text-[17px] leading-[1.7] text-pretty text-fg-muted'>{d.note}</p>
                {d.url && (
                  <a
                    href={d.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    className={`${CTA} mt-2.5 self-start bg-c5`}>
                    Listen
                    <Icon
                      d='M7 17 17 7M8 7h9v9'
                      size={12}
                    />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Header() {
  return (
    <header className='flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-3 py-3.5'>
      <Link
        href='/'
        aria-label={`${profile.name} — portfolio`}
        className='inline-flex h-10 items-center gap-2.5 rounded-full border border-line-strong bg-surface/80 pr-[15px] pl-1 text-fg transition-colors duration-200 hover:border-fg-subtle hover:bg-surface-2'>
        <span
          aria-hidden='true'
          className='relative grid size-[30px] flex-none place-items-center overflow-hidden rounded-full bg-surface-2 font-serif text-[13px] text-fg-subtle italic'>
          {profile.initials}
          {profile.photo && (
            <img
              src={profile.photo}
              alt=''
              className='absolute inset-0 size-full object-cover'
            />
          )}
        </span>
        <span className='flex flex-col leading-[1.2]'>
          <span className='text-[13.5px] font-medium'>{profile.name}</span>
          <span className='font-mono text-[10.5px] leading-[1.3] font-medium text-fg-subtle'>{profile.role}</span>
        </span>
      </Link>
      <div className='flex items-center gap-1.5'>
        <ul
          aria-label='Elsewhere'
          className='flex items-center gap-1.5'>
          {socials.map((s) => {
            const cls =
              'grid size-[34px] place-items-center rounded-full border border-line-strong text-fg-muted transition-colors duration-200 hover:border-fg-subtle hover:bg-surface-2 hover:text-fg';
            return (
              <li key={s.label}>
                {isExternal(s.href) ? (
                  <a
                    href={s.href}
                    target='_blank'
                    rel='noopener noreferrer'
                    aria-label={`${s.label} (opens in a new tab)`}
                    title={s.label}
                    className={cls}>
                    <BrandIcon d={s.icon} />
                  </a>
                ) : (
                  <Link
                    href={s.href}
                    aria-label={s.label}
                    title={s.label}
                    className={cls}>
                    <BrandIcon d={s.icon} />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        <span
          aria-hidden='true'
          className='mx-1 h-4 w-px bg-line-strong'
        />
        <ThemeToggle />
      </div>
    </header>
  );
}

/** Column count by available width. */
const colsFor = (w: number) => (w < 380 ? 1 : w < 600 ? 2 : w < 820 ? 3 : w < 1040 ? 4 : 5);

export function ScrapsWall() {
  const board = site.scraps.layout === 'board';
  const gridRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const [cols, setCols] = useState(3);
  const [open, setOpen] = useState(-1);

  useScrollLock(open >= 0);

  // Column count follows the grid width. ResizeObserver also reports the first size.
  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCols(colsFor(el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isOpen = open >= 0;
  useEffect(() => {
    if (!isOpen) return;
    const id = requestAnimationFrame(() => closeRef.current?.focus());
    const back = returnFocus;
    return () => {
      cancelAnimationFrame(id);
      back.current?.focus?.();
    };
  }, [isOpen]);

  const step = (k: number) => setOpen((o) => (o < 0 ? -1 : (o + k + SORTED.length) % SORTED.length));

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(-1);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen]);

  /** Greedy masonry: each scrap goes into the currently shortest column. */
  const columns = useMemo(() => {
    const cs = Array.from({ length: Math.max(1, cols) }, () => ({ h: 0, items: [] as { d: Scrap; i: number }[] }));
    SORTED.forEach((d, i) => {
      let k = 0;
      cs.forEach((c, j) => {
        if (c.h < cs[k].h - 0.08) k = j;
      });
      cs[k].items.push({ d, i });
      cs[k].h += est(d) + 0.14;
    });
    return cs;
  }, [cols]);

  const openAt = (i: number) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOpen(i);
  };

  return (
    <>
      <Header />

      <main>
        <section
          aria-labelledby='scraps-title'
          className='flex max-w-[640px] flex-col gap-[18px] pt-[clamp(40px,9vh,88px)] pb-[clamp(36px,6vh,56px)]'>
          <h1
            id='scraps-title'
            className='text-[length:clamp(44px,7vw,72px)] leading-none font-medium tracking-[-0.045em]'>
            Scraps<em className='font-serif font-normal tracking-[-0.02em] text-c1 italic'>.</em>
          </h1>
          <p className='text-[length:clamp(16.5px,2.2vw,18px)] leading-[1.65] text-pretty text-fg-muted'>
            Photos, half-formed thoughts, songs on repeat and things I’m reading. Less polished than{' '}
            <Link
              href='/'
              className='text-fg underline decoration-line-strong underline-offset-[3px] hover:decoration-fg'>
              the work
            </Link>{' '}
            — closer to how I actually think.
          </p>
          {SORTED.length > 0 && (
            <div className={`flex flex-wrap items-center gap-x-[18px] gap-y-2 ${MONO} text-fg-subtle`}>
              <span>{SORTED.length} scraps</span>
              <span
                aria-hidden='true'
                className='size-[3px] rounded-full bg-line-strong'
              />
              <span>Newest first</span>
              <span
                aria-hidden='true'
                className='size-[3px] rounded-full bg-line-strong'
              />
              <span>Last added {fullDate(SORTED[0].date)}</span>
            </div>
          )}
        </section>

        {SORTED.length === 0 ? (
          <p className='rounded-[18px] border border-dashed border-line-strong px-6 py-10 text-center text-[15px] text-fg-muted'>
            Nothing pinned up yet. Check back soon.
          </p>
        ) : (
          <section
            aria-label='All scraps'
            className={`rounded-[20px] transition-colors duration-[400ms] ${board ? 'border border-line bg-board px-[clamp(16px,3vw,36px)] py-[clamp(20px,3.4vw,40px)]' : ''}`}
            style={board ? { backgroundImage: 'radial-gradient(circle,var(--dot) 1px,transparent 1.5px)', backgroundSize: '20px 20px' } : undefined}>
            <div
              ref={gridRef}
              className={`flex items-start ${board ? 'gap-7' : 'gap-5'}`}>
              {columns.map((col, c) => (
                <div
                  key={c}
                  className={`flex min-w-0 flex-[1_1_0] flex-col ${board ? 'gap-[30px]' : 'gap-5'}`}>
                  {col.items.map(({ d, i }) => (
                    <ScrapCard
                      key={d.id}
                      d={d}
                      i={i}
                      onOpen={() => openAt(i)}
                    />
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {isOpen && (
        <Lightbox
          index={open}
          onClose={() => setOpen(-1)}
          onStep={step}
          closeRef={closeRef}
        />
      )}
    </>
  );
}
