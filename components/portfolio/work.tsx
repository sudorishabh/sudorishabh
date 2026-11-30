'use client';

/* eslint-disable @next/next/no-img-element -- gallery slides are sized by CSS and swapped via transforms */
import { useCallback, useEffect, useEffectEvent, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { flushSync } from 'react-dom';
import { projects, type Project, type Shot } from '@/content/portfolio';
import { sectionNumber } from '@/content/sections';
import { logoFor } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { useScrollLock } from '@/lib/scroll-lock';
import { pad2, reducedMotion } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Icon } from '@/components/icons';
import { LogoImg } from '@/components/logo-img';
import { SectionHeader, Segs } from '@/components/section-header';
import { ProjectPreview, setupLive } from './project-preview';

interface Geo {
  W: number;
  H: number;
  L: number;
  T: number;
}

/** Where an expanded gallery sits: as large as the viewport allows at 16:10. */
const galleryGeo = (): Geo => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const W = Math.max(260, Math.min(1080, vw - 32, (vh - 150) * 1.6));
  const H = W / 1.6;
  return { W, H, L: (vw - W) / 2, T: Math.max(16, (vh - H) / 2 - 28) };
};

const shotList = (p: Project): Shot[] => (p.shots.length ? p.shots : [{ caption: 'Overview' }]);

/** Animates an element from its previous rect to its new one (FLIP). */
function flip(el: HTMLElement | null | undefined, before: DOMRect | undefined) {
  if (!el || !before || reducedMotion()) return;
  const a = el.getBoundingClientRect();
  if (!a.width || !a.height) return;
  el.animate(
    [
      {
        transformOrigin: '0 0',
        transform: `translate(${before.left - a.left}px,${before.top - a.top}px) scale(${before.width / a.width},${before.height / a.height})`,
      },
      { transformOrigin: '0 0', transform: 'none' },
    ],
    { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' },
  );
}

/** Frame controls: hidden until the frame is hovered, focused or open (always shown on touch). */
const CTL =
  'opacity-0 transition-opacity duration-[250ms] group-hover/frame:opacity-100 group-focus-within/frame:opacity-100 group-data-[open=true]/frame:opacity-100 [@media(hover:none)]:opacity-100';

interface CardProps {
  p: Project;
  i: number;
  idx: number;
  /** Gallery geometry when this card is expanded. */
  geo: Geo | null;
  anyExpanded: boolean;
  hovered: boolean;
  frameRef: (el: HTMLDivElement | null) => void;
  onToggle: () => void;
  onStep: (d: number) => void;
  onHoverIn: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onHoverOut: () => void;
}

function ProjectCard({ p, i, idx, geo, anyExpanded, hovered, frameRef, onToggle, onStep, onHoverIn, onHoverOut }: CardProps) {
  const { dark } = useTheme();
  const frame = useRef<HTMLDivElement | null>(null);
  const touch = useRef({ x: 0, y: 0 });
  const tint = `var(--c${p.tone || (i % 5) + 1})`;
  const mix = (a: number) => `color-mix(in oklch, ${tint} ${a}%, transparent)`;
  const list = shotList(p);
  const n = list.length;
  const ex = !!geo;
  const expLabel = ex ? 'Close gallery' : `Open ${p.title} gallery`;

  // --s scales the 480×300 illustration to the frame width.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const set = (w: number) => el.style.setProperty('--s', (w / 480).toFixed(4));
    set(el.clientWidth);
    if (!('ResizeObserver' in window)) return;
    const ro = new ResizeObserver((es) => es.forEach((e) => set(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => (frame.current ? setupLive(frame.current) : undefined), []);

  const tilt = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || anyExpanded || reducedMotion()) return;
    const w = e.currentTarget;
    const b = w.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width;
    const py = (e.clientY - b.top) / b.height;
    w.style.transition = 'transform .15s ease-out';
    w.style.transform = `perspective(1000px) rotateX(${((0.5 - py) * 7).toFixed(2)}deg) rotateY(${((px - 0.5) * 9).toFixed(2)}deg)`;
    w.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
    w.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    w.style.setProperty('--go', '1');
  };
  const untilt = (e: ReactPointerEvent<HTMLDivElement>) => {
    const w = e.currentTarget;
    w.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)';
    w.style.transform = '';
    w.style.setProperty('--go', '0');
  };

  const frameStyle: CSSProperties = {
    position: geo ? 'fixed' : 'absolute',
    top: geo ? geo.T : 0,
    left: geo ? geo.L : 0,
    width: geo ? geo.W : '100%',
    height: geo ? geo.H : '100%',
    zIndex: geo ? 90 : 1,
    background: `color-mix(in oklch, ${tint} 9%, var(--surface))`,
    boxShadow: geo ? '0 50px 120px -40px rgba(0,0,0,0.55)' : 'none',
  };

  return (
    <article
      id={`project-${p.id}`}
      data-reveal=''
      aria-labelledby={`project-${p.id}-title`}
      className='flex scroll-mt-6 flex-wrap items-center gap-x-7 gap-y-5 border-b border-line py-7'>
      <div
        onPointerEnter={onHoverIn}
        onPointerLeave={onHoverOut}
        className='relative aspect-[16/10] min-w-0 flex-[1_1_260px]'
        style={{ zIndex: hovered ? 3 : 'auto' }}>
        <div
          className='absolute left-0 rounded-xl [transition:top_.8s_cubic-bezier(.22,1,.36,1),bottom_.8s_cubic-bezier(.22,1,.36,1),width_.8s_cubic-bezier(.22,1,.36,1),box-shadow_.8s_ease]'
          style={{
            top: hovered ? '-14%' : '0%',
            bottom: hovered ? '-14%' : '0%',
            width: hovered ? '128%' : '100%',
            boxShadow: hovered ? `0 44px 80px -36px rgba(0,0,0,0.7), 0 30px 90px -34px ${mix(70)}` : '0 0 0 0 rgba(0,0,0,0), 0 0 0 0 rgba(0,0,0,0)',
          }}>
          <div
            onPointerMove={tilt}
            onPointerLeave={untilt}
            className='relative size-full [transition:transform_.6s_cubic-bezier(.2,.8,.2,1)]'>
            <div
              ref={(el) => {
                frame.current = el;
                frameRef(el);
              }}
              data-open={ex ? 'true' : 'false'}
              onTouchStart={(e) => {
                const t = e.touches[0];
                touch.current = { x: t.clientX, y: t.clientY };
              }}
              onTouchEnd={(e) => {
                const t = e.changedTouches[0];
                const dx = t.clientX - touch.current.x;
                const dy = t.clientY - touch.current.y;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) onStep(dx < 0 ? 1 : -1);
              }}
              className='group/frame overflow-hidden rounded-xl border border-line transition-[border-color] duration-300 hover:border-line-strong'
              style={frameStyle}>
              <div
                className='flex h-full [transition:transform_.6s_cubic-bezier(.2,.8,.2,1)]'
                style={{ transform: `translateX(${-idx * 100}%)` }}>
                <div className='relative h-full flex-[0_0_100%] overflow-hidden'>
                  <div
                    aria-hidden='true'
                    className='absolute top-0 left-0 h-[300px] w-[480px] origin-top-left'
                    style={{ transform: 'scale(var(--s,1.333))' }}>
                    <div
                      aria-hidden='true'
                      className='absolute inset-0'
                      style={{ background: `radial-gradient(110% 90% at 100% 0%,${mix(20)},transparent 62%)` }}
                    />
                    <ProjectPreview
                      p={p}
                      i={i}
                      tint={tint}
                      tintSoft={mix(20)}
                      mix={mix}
                    />
                  </div>
                  {p.image && (
                    <img
                      src={p.image}
                      alt={`${p.title} screenshot`}
                      className='absolute inset-0 size-full object-cover'
                    />
                  )}
                </div>
                {list.slice(1).map((sh, k) => (
                  <div
                    key={sh.caption + k}
                    className='relative h-full flex-[0_0_100%] overflow-hidden'
                    style={{ background: `radial-gradient(90% 120% at 50% 0%,${mix(18)},transparent 70%)` }}>
                    <div
                      aria-hidden='true'
                      className='absolute inset-0'
                      style={{ backgroundImage: 'radial-gradient(circle,var(--dot) 1px,transparent 1.4px)', backgroundSize: '18px 18px' }}
                    />
                    <div
                      aria-hidden='true'
                      className='absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center'>
                      <span className='font-mono text-[10.5px] leading-none font-medium text-fg-subtle'>
                        {pad2(k + 2)} / {pad2(n)}
                      </span>
                      <span
                        className='font-serif leading-[1.1] text-fg-muted italic'
                        style={{ fontSize: 'calc(var(--s,1.333) * 44px)' }}>
                        {sh.caption}
                      </span>
                    </div>
                    {sh.image && (
                      <img
                        src={sh.image}
                        alt={`${p.title} — ${sh.caption}`}
                        className='absolute inset-0 size-full object-cover'
                      />
                    )}
                  </div>
                ))}
              </div>

              <div
                aria-hidden='true'
                className='pointer-events-none absolute inset-0 z-[2] transition-opacity duration-500'
                style={{ opacity: 'var(--go,0)', background: 'radial-gradient(520px circle at var(--gx,50%) var(--gy,0%),rgba(255,255,255,0.08),transparent 55%)' }}
              />
              <button
                type='button'
                onClick={onToggle}
                aria-label={expLabel}
                title={expLabel}
                className={`${CTL} absolute top-2.5 right-2.5 z-[3] grid size-[26px] place-items-center rounded-full border border-line-strong bg-bg/72 text-fg backdrop-blur-[8px] hover:border-fg-subtle`}>
                <Icon
                  d={ex ? 'M6 6l12 12M18 6 6 18' : 'M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7'}
                  size={13}
                  strokeWidth={1.9}
                />
              </button>
              {n > 1 && !ex && (
                <div
                  className={`${CTL} absolute right-2.5 bottom-2.5 z-[3] flex items-center rounded-full border border-line-strong bg-bg/72 py-0.5 pr-0.5 pl-2 backdrop-blur-[8px]`}>
                  <span className='mr-1 font-mono text-[10.5px] leading-none font-medium text-fg-muted'>
                    {idx + 1} / {n}
                  </span>
                  <button
                    type='button'
                    onClick={() => onStep(-1)}
                    aria-label='Previous screenshot'
                    className='grid size-6 place-items-center rounded-full text-fg-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg'>
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    type='button'
                    onClick={() => onStep(1)}
                    aria-label='Next screenshot'
                    className='grid size-6 place-items-center rounded-full text-fg-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg'>
                    <ChevronRight size={13} />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div
        className='flex min-w-0 flex-[1_1_260px] flex-col gap-2 [transition:opacity_.55s_ease,transform_.8s_cubic-bezier(.22,1,.36,1)]'
        style={{ opacity: hovered ? 0.28 : 1, transform: hovered ? 'translateX(18px)' : 'none' }}>
        <div className='flex items-center justify-between gap-3'>
          <div className='flex min-w-0 items-center gap-2.5'>
            <span
              aria-hidden='true'
              className='relative grid size-7 flex-none place-items-center overflow-hidden rounded-lg text-[14px] leading-none font-semibold tracking-[-0.03em] text-on-accent'
              style={{ background: tint, boxShadow: `inset 0 1px 0 rgba(255,255,255,0.28), 0 6px 16px -8px ${tint}` }}>
              {p.title.charAt(0).toUpperCase()}
              {p.logo && (
                <img
                  src={p.logo}
                  alt=''
                  className='absolute inset-0 size-full object-cover'
                />
              )}
            </span>
            <h3
              id={`project-${p.id}-title`}
              className='text-[17px] font-medium tracking-[-0.02em]'>
              {p.title} <span className='font-normal text-fg-subtle'>— {p.kind}</span>
            </h3>
          </div>
          <span className='flex-none font-mono text-[11.5px] leading-none font-medium text-fg-subtle'>{p.year}</span>
        </div>
        <p className='text-[14.5px] leading-[1.65] text-pretty text-fg-muted'>
          <Segs text={p.description} />
        </p>
        <div className='mt-1 flex flex-wrap items-center justify-between gap-x-5 gap-y-2'>
          <ul
            aria-label='Built with'
            className='flex flex-wrap gap-1.5'>
            {p.tech.map((name) => {
              const lg = logoFor(name, dark);
              const monogram = (
                <span
                  className='grid size-[13px] place-items-center rounded-[4px] font-mono text-[7.5px] leading-none font-bold'
                  style={{ background: lg.fbBg, color: lg.fbFg }}>
                  {lg.mono1}
                </span>
              );
              return (
                <li
                  key={name}
                  className='inline-flex h-6 items-center gap-1.5 rounded-full pr-[9px] pl-[7px] font-mono text-[11px] leading-none font-medium text-fg-muted'
                  style={{ background: lg.lbg, boxShadow: `inset 0 0 0 1px ${lg.lline}` }}>
                  <span
                    aria-hidden='true'
                    className='relative grid size-[13px] flex-none place-items-center'>
                    <LogoImg
                      src={lg.logo}
                      size={13}
                      className='block size-[13px]'
                      fallback={monogram}
                    />
                  </span>
                  {name}
                </li>
              );
            })}
          </ul>
          <div className='flex gap-4'>
            {p.live && (
              <a
                href={p.live}
                target='_blank'
                rel='noopener noreferrer'
                aria-label={`Live site for ${p.title} (opens in a new tab)`}
                className='inline-flex items-center gap-1 text-[13.5px] font-medium text-fg transition-colors duration-200 hover:text-accent'>
                Live
                <Icon
                  d='M7 17 17 7M8 7h9v9'
                  size={11}
                />
              </a>
            )}
            {p.repo && (
              <a
                href={p.repo}
                target='_blank'
                rel='noopener noreferrer'
                aria-label={`Source code for ${p.title} (opens in a new tab)`}
                className='inline-flex items-center gap-1 text-[13.5px] font-medium text-fg-muted transition-colors duration-200 hover:text-fg'>
                Source
                <Icon
                  d='M7 17 17 7M8 7h9v9'
                  size={11}
                />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** `onGalleryChange` lets the page pause its own shortcuts while a gallery owns the keyboard. */
export function Work({ onGalleryChange }: { onGalleryChange?: (open: boolean) => void }) {
  const [shots, setShots] = useState<Record<string, number>>({});
  const [expanded, setExpanded] = useState<string | null>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const frames = useRef<Record<string, HTMLDivElement | null>>({});
  const hvT = useRef(0);

  const step = useCallback((id: string, d: number) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    const n = shotList(p).length;
    setShots((s) => ({ ...s, [id]: ((s[id] ?? 0) + d + n) % n }));
  }, []);

  const open = (id: string) => {
    const el = frames.current[id];
    const wrap = el?.parentElement;
    // Drop any tilt first, so the FLIP starts from the frame's true rect.
    if (wrap) {
      wrap.style.transition = 'none';
      wrap.style.transform = '';
      wrap.style.setProperty('--go', '0');
    }
    const before = el?.getBoundingClientRect();
    clearTimeout(hvT.current);
    flushSync(() => {
      setGeo(galleryGeo());
      setExpanded(id);
      setHoverId(null);
    });
    flip(frames.current[id], before);
  };

  const close = () => {
    if (!expanded) return;
    const id = expanded;
    const before = frames.current[id]?.getBoundingClientRect();
    flushSync(() => setExpanded(null));
    flip(frames.current[id], before);
  };

  const onGalleryKey = useEffectEvent((e: KeyboardEvent) => {
    if (!expanded) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      step(expanded, e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  useEffect(() => {
    onGalleryChange?.(!!expanded);
  }, [expanded, onGalleryChange]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => onGalleryKey(e);
    const onResize = () => setGeo(galleryGeo());
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [expanded]);

  useScrollLock(!!expanded);

  useEffect(() => {
    const t = hvT;
    return () => clearTimeout(t.current);
  }, []);

  const hoverIn = (id: string, e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || expanded || reducedMotion()) return;
    const cell = e.currentTarget;
    const parent = cell.parentElement;
    if (parent && cell.offsetWidth > parent.clientWidth * 0.7) return; // stacked layout: no hover zoom
    clearTimeout(hvT.current);
    hvT.current = window.setTimeout(() => setHoverId(id), 90);
  };
  const hoverOut = (id: string) => {
    clearTimeout(hvT.current);
    setHoverId((h) => (h === id ? null : h));
  };

  const ex = expanded ? projects.find((p) => p.id === expanded) : undefined;
  const exList = ex ? shotList(ex) : [];
  const exIdx = ex ? Math.min(shots[ex.id] ?? 0, exList.length - 1) : 0;

  return (
    <section
      id='work'
      aria-labelledby='work-title'
      className='scroll-mt-6 pt-[88px]'>
      <div className='flex flex-col gap-5'>
        <SectionHeader
          n={sectionNumber('work')}
          tone={2}
          id='work-title'
          title='Selected work'
        />
        <div className='flex min-w-0 flex-col'>
          {projects.map((p, i) => (
            <ProjectCard
              key={p.id}
              p={p}
              i={i}
              idx={Math.min(shots[p.id] ?? 0, shotList(p).length - 1)}
              geo={expanded === p.id ? geo : null}
              anyExpanded={!!expanded}
              hovered={hoverId === p.id && !expanded}
              frameRef={(el) => {
                frames.current[p.id] = el;
              }}
              onToggle={() => (expanded === p.id ? close() : open(p.id))}
              onStep={(d) => step(p.id, d)}
              onHoverIn={(e) => hoverIn(p.id, e)}
              onHoverOut={() => hoverOut(p.id)}
            />
          ))}
        </div>
      </div>

      {ex && geo && (
        <>
          <div
            onClick={close}
            aria-hidden='true'
            className='fixed inset-0 z-[85] bg-bg/84 backdrop-blur-[10px]'
          />
          <div
            role='toolbar'
            aria-label='Gallery'
            className='fixed z-[91] flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5'
            style={{ top: geo.T + geo.H + 16, left: geo.L, width: geo.W }}>
            <p
              aria-live='polite'
              className='text-[14px] text-fg'>
              <span className='font-medium'>{ex.title}</span> <span className='text-fg-subtle'>— {exList[exIdx].caption}</span>
            </p>
            <div className='flex items-center gap-1'>
              <span className='mr-2 font-mono text-[11px] leading-none font-medium text-fg-subtle'>
                {exIdx + 1} / {exList.length}
              </span>
              <button
                type='button'
                onClick={() => step(ex.id, -1)}
                aria-label='Previous screenshot'
                className='grid size-[34px] place-items-center rounded-full border border-line-strong text-fg transition-colors duration-200 hover:bg-surface-2'>
                <ChevronLeft />
              </button>
              <button
                type='button'
                onClick={() => step(ex.id, 1)}
                aria-label='Next screenshot'
                className='grid size-[34px] place-items-center rounded-full border border-line-strong text-fg transition-colors duration-200 hover:bg-surface-2'>
                <ChevronRight />
              </button>
              <button
                type='button'
                onClick={close}
                className='ml-1.5 inline-flex h-[34px] items-center gap-2 rounded-full bg-fg px-3.5 text-[13px] font-medium text-bg'>
                Close
                <kbd className='font-mono text-[10px] leading-none font-medium opacity-60'>esc</kbd>
              </button>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
