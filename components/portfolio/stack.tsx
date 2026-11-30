'use client';

import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { education, experience, projects, skills } from '@/content/portfolio';
import { sectionNumber } from '@/content/sections';
import { logoFor } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { LogoImg } from '@/components/logo-img';
import { MONO_LABEL, SectionHeader } from '@/components/section-header';

const ALL = skills.flatMap((c) => c.items.map((it) => ({ ...it, cat: c.category })));
/** The year scrubber only makes sense once every tool says when it was picked up. */
const TIMELINE = ALL.length > 0 && ALL.every((it) => it.since);
const Y1 = new Date().getFullYear();
const Y0 = TIMELINE ? Math.min(...ALL.map((it) => it.since ?? Y1)) : Y1;
const ORDERED = TIMELINE
  ? [...ALL].sort((a, b) => (a.since ?? 9999) - (b.since ?? 9999) || (b.core ? 1 : 0) - (a.core ? 1 : 0))
  : ALL;
const CATS = [
  { label: 'All', count: ALL.length, dot: 'conic-gradient(var(--c1),var(--c2),var(--c3),var(--c4),var(--c5),var(--c1))', soft: 'var(--surface-2)' },
  ...skills.map((c, k) => ({ label: c.category, count: c.items.length, dot: `var(--c${(k % 5) + 1})`, soft: `var(--c${(k % 5) + 1}-soft)` })),
];

const IDLE = TIMELINE
  ? 'Ordered by the year I picked each one up. Brighter = daily drivers. Press play to watch it grow, or hover any tool.'
  : 'Brighter = daily drivers. Hover any tool to see where I’ve used it.';

/** Readout under the stack: hovered tool → years and where it was used; scrubbed year → kit size. */
function describe(name: string | null, yr: number) {
  if (!name) {
    if (TIMELINE && yr < Y1) {
      const n = ALL.filter((it) => (it.since ?? 0) <= yr).length;
      const fresh = ALL.filter((it) => it.since === yr).map((it) => it.name);
      return { name: String(yr), detail: ` — ${n} tools in the kit${fresh.length ? ' · new: ' + fresh.join(', ') : ''}` };
    }
    return { name: '', detail: IDLE };
  }
  const item = ALL.find((it) => it.name === name);
  const k = name.toLowerCase();
  const where: string[] = [];
  const add = (w: string) => {
    if (!where.includes(w)) where.push(w);
  };
  experience.forEach((e) => e.stack.forEach((t) => t.toLowerCase() === k && add(e.company)));
  education.forEach((e) => e.stack.forEach((t) => t.toLowerCase() === k && add(e.short)));
  projects.forEach((p) => p.tech.forEach((t) => t.toLowerCase() === k && add(p.title)));
  const parts: string[] = [];
  if (item?.since) {
    const n = Y1 - item.since;
    parts.push(`${n < 1 ? 'under a year' : n + (n === 1 ? ' year' : ' years')}, since ${item.since}`);
  }
  parts.push(where.length ? 'used at ' + where.join(', ') : 'side projects & experiments');
  return { name, detail: ' — ' + parts.join(' · ') };
}

/** Play button and draggable year scale. Only mounted when the timeline is on. */
function Timeline({ yr, setYear }: { yr: number; setYear: (y: number | null) => void }) {
  const [playing, setPlaying] = useState(false);
  const playT = useRef(0);
  const scrubbing = useRef(false);
  const inKit = ALL.filter((it) => (it.since ?? 0) <= yr).length;
  const pct = ((yr - Y0) / Math.max(1, Y1 - Y0)) * 100;

  useEffect(() => () => clearInterval(playT.current), []);

  const setYr = (y: number) => {
    const v = Math.max(Y0, Math.min(Y1, Math.round(y)));
    setYear(v >= Y1 ? null : v);
  };
  const stopPlay = () => {
    clearInterval(playT.current);
    setPlaying(false);
  };
  const play = () => {
    if (playing) {
      stopPlay();
      return;
    }
    let y = yr >= Y1 ? Y0 : yr;
    setYear(y);
    setPlaying(true);
    clearInterval(playT.current);
    playT.current = window.setInterval(() => {
      y++;
      if (y >= Y1) {
        clearInterval(playT.current);
        setYear(null);
        setPlaying(false);
      } else setYear(y);
    }, 650);
  };

  const yearFromX = (e: ReactPointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return Y0 + Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * (Y1 - Y0);
  };
  const onDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    stopPlay();
    scrubbing.current = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer already released */
    }
    setYr(yearFromX(e));
  };
  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!scrubbing.current) return;
    const y = Math.round(yearFromX(e));
    if (y !== yr) setYr(y);
  };
  const onUp = () => {
    scrubbing.current = false;
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    let n: number | null = null;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') n = yr - 1;
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') n = yr + 1;
    else if (e.key === 'Home') n = Y0;
    else if (e.key === 'End') n = Y1;
    if (n != null) {
      e.preventDefault();
      stopPlay();
      setYr(n);
    }
  };
  const playLabel = playing ? 'Pause timeline' : 'Play the stack timeline';

  return (
    <div
      data-reveal=''
      className='flex items-start gap-3.5'>
      <button
        type='button'
        onClick={play}
        aria-label={playLabel}
        title={playLabel}
        className='grid size-[30px] flex-none place-items-center rounded-full border border-line-strong text-fg transition-colors duration-200 hover:border-fg-subtle hover:bg-surface-2'>
        <svg
          width='10'
          height='10'
          viewBox='0 0 24 24'
          fill='currentColor'
          aria-hidden='true'>
          <path d={playing ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4.5v15l13-7.5z'} />
        </svg>
      </button>
      <div
        role='slider'
        tabIndex={0}
        aria-label='Show my stack as of year'
        aria-valuemin={Y0}
        aria-valuemax={Y1}
        aria-valuenow={yr}
        aria-valuetext={`${yr}, ${inKit} tools`}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={onKey}
        className='relative mr-1.5 h-[38px] min-w-0 flex-1 cursor-ew-resize touch-none rounded-md'>
        <span
          aria-hidden='true'
          className='absolute inset-x-0 top-[15px] h-px bg-line-strong'
        />
        <span
          aria-hidden='true'
          className='absolute top-[15px] left-0 h-px bg-accent transition-[width] duration-[250ms]'
          style={{ width: pct + '%' }}
        />
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-x-0 top-0 flex justify-between'>
          {Array.from({ length: Y1 - Y0 + 1 }, (_, k) => {
            const y = Y0 + k;
            const reached = y <= yr;
            return (
              <span
                key={y}
                className='flex w-0 flex-col items-center gap-1.5'>
                <span className={`mt-3 h-[7px] w-px transition-colors duration-[250ms] ${reached ? 'bg-accent' : 'bg-line-strong'}`} />
                <span
                  className={`font-mono text-[10px] leading-none font-medium whitespace-nowrap transition-colors duration-[250ms] ${y === yr ? 'text-fg' : reached ? 'text-fg-muted' : 'text-fg-subtle'}`}>
                  ’{String(y).slice(2)}
                </span>
              </span>
            );
          })}
        </div>
        <span
          aria-hidden='true'
          className='absolute top-[15px] -mt-[5px] -ml-[5.5px] size-[11px] rounded-full bg-accent shadow-[0_0_0_4px_var(--accent-soft)] transition-[left] duration-[250ms]'
          style={{ left: pct + '%' }}
        />
      </div>
    </div>
  );
}

export function Stack() {
  const { dark } = useTheme();
  const [skill, setSkill] = useState<string | null>(null);
  const [cat, setCat] = useState('All');
  const [year, setYear] = useState<number | null>(null);

  const yr = year ?? Y1;
  const info = describe(skill, yr);
  const clear = () => setSkill(null);

  return (
    <section
      id='skills'
      aria-labelledby='skills-title'
      className='scroll-mt-6 pt-[88px]'>
      <div className='flex flex-col gap-5'>
        <SectionHeader
          n={sectionNumber('skills')}
          tone={1}
          id='skills-title'
          title='Stack'>
          <p className={`flex-none ${MONO_LABEL} text-fg-subtle`}>{ALL.length} tools</p>
        </SectionHeader>
        <div className='flex min-w-0 flex-col gap-5'>
          <div
            data-reveal=''
            role='group'
            aria-label='Filter by category'
            className='-ml-2.5 flex flex-wrap gap-0.5'>
            {CATS.map((c) => {
              const on = cat === c.label;
              return (
                <button
                  key={c.label}
                  type='button'
                  aria-pressed={on}
                  onClick={() => setCat(c.label)}
                  className={`inline-flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[13px] transition-colors duration-200 hover:text-fg ${on ? 'text-fg' : 'text-fg-subtle'}`}
                  style={{ background: on ? c.soft : 'transparent' }}>
                  <span
                    aria-hidden='true'
                    className='size-[7px] flex-none rounded-full'
                    style={{ background: c.dot }}
                  />
                  {c.label}
                  <span className='font-mono text-[10px] leading-none font-medium text-fg-subtle'>{c.count}</span>
                </button>
              );
            })}
          </div>

          <ul
            data-reveal=''
            aria-label={TIMELINE ? 'Tools, ordered by the year I picked them up' : 'Tools'}
            onMouseLeave={clear}
            className='flex flex-wrap items-baseline gap-x-5 gap-y-0.5'>
            {ORDERED.map((it) => {
              const match = cat === 'All' || it.cat === cat;
              const on = skill === it.name;
              const has = (it.since ?? 0) <= yr;
              const lg = logoFor(it.name, dark);
              // Absolute, so the tile's own text never becomes the row's baseline.
              const monogram = (
                <span
                  className='absolute inset-0 grid place-items-center rounded-[24%] font-mono text-[0.3em] leading-none font-bold tracking-[-0.04em]'
                  style={{ background: lg.fbBg, color: lg.fbFg }}>
                  {lg.mono}
                </span>
              );
              return (
                <li key={it.name}>
                  <button
                    type='button'
                    onMouseEnter={() => setSkill(it.name)}
                    onFocus={() => setSkill(it.name)}
                    onBlur={clear}
                    aria-describedby='stack-readout'
                    className='inline-flex items-start gap-[3px] text-[length:clamp(20px,3.1vw,27px)] leading-[1.4] tracking-[-0.035em] [transition:color_.2s_ease,opacity_.45s_ease,transform_.5s_cubic-bezier(.2,.8,.2,1)]'
                    style={{
                      fontWeight: it.core ? 500 : 400,
                      color: on ? lg.lc : it.core ? 'var(--fg)' : 'var(--fg-subtle)',
                      opacity: !has ? 0.06 : match ? 1 : 0.14,
                      transform: has ? 'none' : 'translateY(8px)',
                    }}>
                    <span
                      aria-hidden='true'
                      className='relative mr-[0.24em] grid size-[0.8em] flex-none place-items-center self-center'>
                      <LogoImg
                        src={lg.logo}
                        size={22}
                        className='block size-full object-contain'
                        fallback={monogram}
                      />
                    </span>
                    {it.name}
                    {it.since && (
                      <sup className='mt-[0.45em] font-mono text-[10px] leading-none font-medium tracking-normal text-fg-subtle'>
                        ’{String(it.since).slice(2)}
                      </sup>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {TIMELINE && (
            <Timeline
              yr={yr}
              setYear={setYear}
            />
          )}

          <div
            data-reveal=''
            className='flex min-h-[46px] items-baseline gap-2.5 border-t border-line pt-3'>
            <span
              aria-hidden='true'
              className='flex-none font-mono text-[12px] leading-[1.6] font-medium text-accent'>
              ›
            </span>
            <p
              id='stack-readout'
              aria-live='polite'
              className='min-w-0 flex-1 text-[13.5px] leading-[1.6] text-fg-muted'>
              <span
                className='font-medium'
                style={{ color: skill ? logoFor(skill, dark).lc : 'var(--fg)' }}>
                {info.name}
              </span>
              {info.detail}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
