'use client';

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from 'react';
import { profile } from '@/content/portfolio';
import { site } from '@/lib/config';
import { matrixCaption } from '@/lib/contrib';
import { useContrib } from '@/lib/contrib-context';
import { useTheme } from '@/lib/theme/provider';
import { reducedMotion } from '@/lib/utils';

/** Largest font size the name is drawn at; it is otherwise fitted to the full width. */
const MAX_FONT = 132;

/** Opacity per activity level when a dot is at rest. */
const HEAT_ALPHA = [0.28, 0.75, 0.85, 0.93, 1];

export const HEAT_LEGEND = ['color-mix(in oklch, var(--fg) 28%, transparent)', 'var(--c4)', 'var(--c3)', 'var(--c2)', 'var(--c1)'];

interface Dot {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  sx: number;
  sy: number;
  lvl: number;
}

interface MatrixApi {
  recolor: () => void;
  move: (e: ReactPointerEvent) => void;
  leave: () => void;
  burst: (e: ReactPointerEvent) => void;
}

/**
 * Your name drawn as a dot matrix. With a contribution calendar, each dot sits
 * on one day and takes that day's colour; without one, the colours sweep the
 * palette left to right. Dots scatter around the cursor and drift apart as
 * the page scrolls.
 */
export function DotMatrix({ readRef }: { readRef: RefObject<HTMLParagraphElement | null> }) {
  const { theme } = useTheme();
  const contrib = useContrib();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<MatrixApi | null>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = canvasRef.current;
    if (!wrap || !cv) return;
    const text = profile.matrixText || profile.name;
    const pad = 24;
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim() || 'ui-sans-serif, system-ui, sans-serif';
    let dots: Dot[] = [];
    let ctx: CanvasRenderingContext2D | null = null;
    let raf = 0;
    let scrollRaf = 0;
    let resizeT = 0;
    let introT = 0;
    let W = 0;
    let H = 0;
    let r = 2;
    let sp = 0;
    let mx = -9999;
    let my = -9999;
    let hover = -1;
    let alive = true;
    let tb: { x0: number; x1: number; y0: number; y1: number } | null = null;
    let colors: string[] = [];

    const readColors = () => {
      const cs = getComputedStyle(document.documentElement);
      const g = (k: string) => cs.getPropertyValue(k).trim();
      const fg = g('--fg') || '#EDECE8';
      const acc = g('--accent') || '#E8A657';
      colors = [fg, g('--c4') || acc, g('--c3') || acc, g('--c2') || acc, g('--c1') || acc];
    };
    /** Index of the calendar day under a point on the text, or -1. */
    const cellAt = (x: number, y: number) => {
      if (!tb || x < tb.x0 || x >= tb.x1 || y < tb.y0 || y >= tb.y1) return -1;
      const col = Math.min(52, Math.floor(((x - tb.x0) / (tb.x1 - tb.x0)) * 53));
      const row = Math.min(6, Math.floor(((y - tb.y0) / (tb.y1 - tb.y0)) * 7));
      return col * 7 + row;
    };
    const levelAt = (x: number, y: number) => {
      if (contrib) {
        const ci = cellAt(x, y);
        return ci >= 0 ? (contrib.cells[ci]?.lvl ?? 0) : 0;
      }
      if (!tb) return 0;
      return 1 + Math.min(3, Math.floor(((x - tb.x0) / (tb.x1 - tb.x0)) * 4));
    };
    const setRead = (t: string | null) => {
      const el = readRef.current;
      if (!el) return;
      el.textContent = t || matrixCaption(contrib);
      el.style.color = t ? 'var(--fg)' : '';
    };

    const frame = () => {
      raf = 0;
      if (!ctx || !dots.length) return;
      const R = 64;
      const R2 = R * R;
      const S = 110;
      // Ten buckets: five levels, each split into resting and moving dots.
      const B: Dot[][] = Array.from({ length: 10 }, () => []);
      let energy = 0;
      for (const d of dots) {
        const tx = d.hx + d.sx * sp * S;
        const ty = d.hy + d.sy * sp * S;
        const dx = d.x - mx;
        const dy = d.y - my;
        const q = dx * dx + dy * dy;
        if (q < R2 && q > 0.01) {
          const dist = Math.sqrt(q);
          const f = (1 - dist / R) * 2.2;
          d.vx += (dx / dist) * f;
          d.vy += (dy / dist) * f;
        }
        d.vx = (d.vx + (tx - d.x) * 0.05) * 0.84;
        d.vy = (d.vy + (ty - d.y) * 0.05) * 0.84;
        d.x += d.vx;
        d.y += d.vy;
        energy += Math.abs(d.vx) + Math.abs(d.vy);
        B[d.lvl + (Math.abs(tx - d.x) + Math.abs(ty - d.y) > 2.5 ? 5 : 0)].push(d);
      }
      ctx.clearRect(0, 0, W, H);
      const fade = 1 - sp * 0.75;
      for (let k = 0; k < 10; k++) {
        const L = B[k];
        if (!L.length) continue;
        const lv = k % 5;
        ctx.globalAlpha = (k >= 5 ? (lv ? 1 : 0.7) : HEAT_ALPHA[lv]) * fade;
        ctx.fillStyle = colors[lv];
        ctx.beginPath();
        for (const d of L) {
          ctx.moveTo(d.x + r, d.y);
          ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (energy > 0.15) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    /** Rasterises the text offscreen and samples it into a grid of dots. */
    const build = (intro: boolean) => {
      const w = wrap.clientWidth;
      if (!w) return;
      const off = document.createElement('canvas');
      const o = off.getContext('2d', { willReadFrequently: true });
      if (!o) return;
      const setFont = (fs: number) => {
        // The expanded width fills the row at a smaller size, so the matrix is shorter.
        o.font = `600 expanded ${fs}px ${family}`;
        if (!o.font.includes(`${fs}px`)) o.font = `600 ${fs}px ${family}`;
        if ('fontStretch' in o) o.fontStretch = 'expanded';
        (o as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = `${(-fs * 0.03).toFixed(1)}px`;
      };
      setFont(100);
      const fs = Math.max(34, Math.min(MAX_FONT, Math.floor((100 * (w - pad * 2)) / o.measureText(text).width)));
      const step = Math.max(3, Math.round(fs / 21));
      const tmpH = Math.ceil(fs * 1.5);
      off.width = w;
      off.height = tmpH;
      setFont(fs);
      o.fillStyle = '#000';
      const left = site.heroAlign === 'center' ? Math.max(pad, Math.round((w - o.measureText(text).width) / 2)) : pad;
      o.fillText(text, left, Math.round(fs * 1.1));
      const img = o.getImageData(0, 0, w, tmpH).data;
      const pts: number[] = [];
      let minY = 1e9;
      let maxY = -1;
      let minX = 1e9;
      let maxX = -1;
      for (let y = step >> 1; y < tmpH; y += step) {
        for (let x = step >> 1; x < w; x += step) {
          if (img[(y * w + x) * 4 + 3] > 110) {
            pts.push(x, y);
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
          }
        }
      }
      if (maxY < 0) return;
      const h = maxY - minY + pad * 2 + step;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.height = h + 'px';
      wrap.style.marginTop = -pad + 'px';
      wrap.style.marginBottom = -pad + 'px';
      ctx = cv.getContext('2d');
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      W = w;
      H = h;
      r = step * 0.36;
      tb = { x0: minX - step / 2, x1: maxX + step / 2, y0: pad, y1: pad + maxY - minY + step };
      const scatter = intro && !reducedMotion() && site.scrollReveal;
      dots = [];
      for (let i = 0; i < pts.length; i += 2) {
        const hx = pts[i];
        const hy = pts[i + 1] - minY + pad + step / 2;
        const a = Math.random() * Math.PI * 2;
        const rr = scatter ? 40 + Math.random() * 140 : 0;
        const b = Math.random() * Math.PI * 2;
        const m = 0.35 + Math.random() * 0.9;
        dots.push({
          hx,
          hy,
          x: hx + Math.cos(a) * rr,
          y: hy + Math.sin(a) * rr * 0.5,
          vx: 0,
          vy: 0,
          sx: Math.cos(b) * m,
          sy: Math.sin(b) * m * 0.6 - 0.45,
          lvl: levelAt(hx, hy),
        });
      }
      readColors();
      cancelAnimationFrame(raf);
      raf = 0;
      if (scatter) introT = window.setTimeout(() => alive && kick(), 250);
      else frame();
    };

    const onScroll = () => {
      if (scrollRaf || reducedMotion()) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const s = Math.pow(Math.max(0, Math.min(1, window.scrollY / 560)), 1.3);
        if (Math.abs(s - sp) > 0.0005) {
          sp = s;
          kick();
        }
      });
    };
    const onResize = () => {
      if (wrap.clientWidth !== W) {
        clearTimeout(resizeT);
        resizeT = window.setTimeout(() => build(false), 120);
      }
    };

    api.current = {
      recolor: () => {
        readColors();
        if (dots.length) frame();
      },
      move: (e) => {
        const b = cv.getBoundingClientRect();
        mx = e.clientX - b.left;
        my = e.clientY - b.top;
        kick();
        if (!contrib) return;
        const ci = cellAt(mx, my);
        if (ci !== hover) {
          hover = ci;
          setRead(ci >= 0 ? (contrib.cells[ci]?.text ?? null) : null);
        }
      },
      leave: () => {
        mx = my = -9999;
        kick();
        hover = -1;
        setRead(null);
      },
      burst: (e) => {
        if (!dots.length || reducedMotion()) return;
        const b = cv.getBoundingClientRect();
        const cx = e.clientX - b.left;
        const cy = e.clientY - b.top;
        const R = 280;
        dots.forEach((d) => {
          const dx = d.x - cx;
          const dy = d.y - cy;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < R) {
            const f = (1 - dist / R) * 15 * (0.6 + Math.random() * 0.8);
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f * 0.8;
          }
        });
        kick();
      },
    };

    const go = () => {
      if (alive) build(true);
    };
    document.fonts.load(`600 100px ${family}`).then(go, go);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    onScroll();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      clearTimeout(resizeT);
      clearTimeout(introT);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      api.current = null;
    };
  }, [readRef, contrib]);

  useEffect(() => {
    api.current?.recolor();
  }, [theme]);

  return (
    <div
      data-hero=''
      ref={wrapRef}
      aria-hidden='true'
      onPointerMove={(e) => api.current?.move(e)}
      onPointerLeave={() => api.current?.leave()}
      onPointerDown={(e) => api.current?.burst(e)}
      className='relative -mx-5 -my-6 cursor-crosshair touch-pan-y'>
      <canvas
        ref={canvasRef}
        className='block h-[150px] w-full'
      />
    </div>
  );
}
