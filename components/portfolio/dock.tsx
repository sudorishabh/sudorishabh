'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SECTIONS } from '@/content/sections';
import { ICONS } from '@/content/icons';
import { useMediaQuery, useModKey } from '@/lib/hooks';
import { Icon } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';

/** Circumference of the progress ring (r = 15.5). */
const RING = 97.4;

interface DockProps {
  toast: string;
  /** Adds the ⌘K button. */
  onOpenPalette?: () => void;
}

/** Floating section nav: appears after the hero, highlights the active section, shows scroll progress. */
export function Dock({ toast, onOpenPalette }: DockProps) {
  const [active, setActive] = useState('top');
  const [shown, setShown] = useState(false);
  const labels = useMediaQuery('(min-width: 760px)', true);
  const modKey = useModKey();
  const dockRef = useRef<HTMLElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const placed = useRef(false);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? Math.min(1, y / max) : 0;
        if (ringRef.current) ringRef.current.style.strokeDashoffset = String(RING * (1 - p));
        let next = 'top';
        SECTIONS.forEach((s) => {
          const el = document.getElementById(s.id);
          if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) next = s.id;
        });
        // The last section is often too short to reach the trigger line; the page bottom counts as reaching it.
        if (max > 0 && y >= max - 4) next = SECTIONS[SECTIONS.length - 1]?.id ?? next;
        const hero = document.getElementById('top');
        setActive(next);
        setShown(!!hero && hero.getBoundingClientRect().bottom < window.innerHeight * 0.6);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  /** Slides the coloured pill under the active link. The first placement jumps rather than animates. */
  const position = useCallback(() => {
    const dock = dockRef.current;
    const ind = indRef.current;
    if (!dock || !ind) return;
    const el = dock.querySelector<HTMLElement>(`[data-dock="${active}"]`);
    if (!el) {
      ind.style.opacity = '0';
      return;
    }
    if (!placed.current) ind.style.transition = 'none';
    ind.style.opacity = '1';
    const sec = SECTIONS.find((x) => x.id === active);
    ind.style.background = sec ? `var(--c${sec.tone}-soft)` : '';
    ind.style.width = el.offsetWidth + 'px';
    ind.style.transform = `translateX(${el.offsetLeft}px)`;
    if (!placed.current) {
      ind.getBoundingClientRect();
      ind.style.transition = '';
      placed.current = true;
    }
  }, [active]);

  useEffect(() => {
    const id = requestAnimationFrame(position);
    return () => cancelAnimationFrame(id);
  }, [position, labels]);

  useEffect(() => {
    window.addEventListener('resize', position);
    document.fonts.ready.then(position);
    return () => window.removeEventListener('resize', position);
  }, [position]);

  return (
    <div className='pointer-events-none fixed inset-x-0 bottom-0 z-[55] flex flex-col items-center gap-2 px-2.5 pb-[max(14px,env(safe-area-inset-bottom))]'>
      {toast && (
        <p
          role='status'
          className='pointer-events-auto rounded-full bg-fg px-[13px] py-[7px] text-[12.5px] font-medium text-bg shadow-[0_16px_32px_-16px_rgba(0,0,0,0.6)]'>
          {toast}
        </p>
      )}
      <nav
        ref={dockRef}
        aria-label='Sections'
        className='flex max-w-full items-center gap-0.5 rounded-full border border-line-strong bg-surface/82 p-1 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.04)] backdrop-blur-[18px] backdrop-saturate-150 [transition:opacity_.35s_ease,transform_.55s_cubic-bezier(.2,.8,.2,1),visibility_.55s]'
        style={{
          pointerEvents: shown ? 'auto' : 'none',
          opacity: shown ? 1 : 0,
          transform: shown ? 'none' : 'translateY(calc(100% + 28px))',
          visibility: shown ? 'visible' : 'hidden',
        }}>
        <a
          href='#top'
          aria-label='Back to top'
          title='Back to top'
          className='relative grid size-[34px] flex-none place-items-center rounded-full text-fg'>
          <svg
            width='34'
            height='34'
            viewBox='0 0 34 34'
            aria-hidden='true'
            className='absolute inset-0'
            style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx='17'
              cy='17'
              r='15.5'
              fill='none'
              stroke='var(--line-strong)'
              strokeWidth='1'
            />
            <defs>
              <linearGradient
                id='pf-ring'
                x1='0'
                y1='0'
                x2='1'
                y2='1'>
                <stop
                  offset='0'
                  style={{ stopColor: 'var(--c1)' }}
                />
                <stop
                  offset='0.5'
                  style={{ stopColor: 'var(--c3)' }}
                />
                <stop
                  offset='1'
                  style={{ stopColor: 'var(--c5)' }}
                />
              </linearGradient>
            </defs>
            <circle
              ref={ringRef}
              cx='17'
              cy='17'
              r='15.5'
              fill='none'
              stroke='url(#pf-ring)'
              strokeWidth='1.5'
              strokeLinecap='round'
              strokeDasharray={RING}
              strokeDashoffset={RING}
            />
          </svg>
          <Icon
            d='M12 19V5M6 11l6-6 6 6'
            size={13}
            strokeWidth={1.9}
            className='relative'
          />
        </a>
        <span
          aria-hidden='true'
          className='mx-1 h-4 w-px flex-none bg-line-strong'
        />
        <div className='relative min-w-0'>
          <span
            ref={indRef}
            aria-hidden='true'
            className='absolute inset-y-0 left-0 w-0 rounded-full opacity-0 [transition:transform_.45s_cubic-bezier(.3,.8,.2,1),width_.45s_cubic-bezier(.3,.8,.2,1),opacity_.3s_ease]'
          />
          <ul className='relative flex items-center gap-px'>
            {SECTIONS.map((s) => {
              const on = active === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={'#' + s.id}
                    data-dock={s.id}
                    aria-label={s.label}
                    title={s.label}
                    aria-current={on ? 'location' : undefined}
                    className={`flex h-[34px] min-w-[34px] items-center justify-center rounded-full text-[12.5px] font-medium whitespace-nowrap transition-colors duration-[250ms] hover:text-fg ${labels ? 'px-[11px]' : 'px-0'} ${on ? '' : 'text-fg-muted'}`}
                    style={on ? { color: `var(--c${s.tone})` } : undefined}>
                    {labels ? (
                      <span>{s.label}</span>
                    ) : (
                      <Icon
                        d={ICONS[s.id]}
                        size={15}
                        strokeWidth={1.6}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
        <span
          aria-hidden='true'
          className='mx-1 h-4 w-px flex-none bg-line-strong'
        />
        {labels && onOpenPalette && (
          <button
            type='button'
            onClick={onOpenPalette}
            aria-label='Open command menu'
            title='Command menu'
            className='inline-flex h-[34px] flex-none items-center gap-0.5 rounded-full px-2 text-fg-subtle transition-colors duration-200 hover:bg-surface-2 hover:text-fg'>
            <kbd className='inline-grid h-[18px] min-w-[18px] place-items-center rounded-[4px] border border-line-strong px-1 font-mono text-[10px] leading-none font-medium'>
              {modKey}
            </kbd>
            <kbd className='inline-grid h-[18px] min-w-[18px] place-items-center rounded-[4px] border border-line-strong font-mono text-[10px] leading-none font-medium'>
              K
            </kbd>
          </button>
        )}
        <ThemeToggle bordered={false} />
      </nav>
    </div>
  );
}
