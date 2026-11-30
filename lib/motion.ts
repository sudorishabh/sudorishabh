import { reducedMotion } from './utils';

const EASE = 'cubic-bezier(.2,.7,.2,1)';

/** Animates a number inside an element from 0 to its current text value. */
export function countUp(el: HTMLElement) {
  const full = el.textContent || '';
  const m = full.match(/^(\D*?)([\d,]*\.?\d+)(.*)$/);
  if (!m) return;
  const [, pre, raw, suf] = m;
  const dec = (raw.split('.')[1] || '').length;
  const comma = raw.includes(',');
  const target = parseFloat(raw.replace(/,/g, ''));
  // Inline numbers would reflow the sentence on every frame; pin their width first.
  const inline = getComputedStyle(el).display === 'inline';
  if (inline) {
    el.style.display = 'inline-block';
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    el.style.textAlign = 'right';
  }
  const fmt = (v: number) =>
    pre + (comma ? v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec)) + suf;
  const t0 = performance.now();
  const dur = 1300;
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / dur);
    const e = 1 - Math.pow(1 - t, 3);
    if (t < 1) {
      el.textContent = fmt(target * e);
      requestAnimationFrame(step);
    } else {
      el.textContent = full;
      if (inline) {
        el.style.display = '';
        el.style.minWidth = '';
        el.style.textAlign = '';
      }
    }
  };
  el.textContent = fmt(0);
  requestAnimationFrame(step);
}

/** Scrambles a heading's letters and resolves them left to right. */
export function decode(el: HTMLElement) {
  const final = el.textContent || '';
  const G = 'abcdeghkmnopqrsuvwxyz#%&*+=/<>';
  const n = final.length;
  const t0 = performance.now();
  const dur = 520 + n * 45;
  el.style.minWidth = el.getBoundingClientRect().width + 'px';
  let last = 0;
  const step = (now: number) => {
    const t = (now - t0) / dur;
    if (t >= 1) {
      el.textContent = final;
      el.style.minWidth = '';
      return;
    }
    if (now - last > 45) {
      last = now;
      let out = '';
      for (let i = 0; i < n; i++) {
        const c = final[i];
        out += c === ' ' || t > 0.15 + (i / n) * 0.8 ? c : G[(Math.random() * G.length) | 0];
      }
      el.textContent = out;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * Hero entrance ([data-hero]), scroll reveal ([data-reveal]),
 * count-up numbers ([data-count]) and decoding headings ([data-decode]).
 * Returns a cleanup that leaves every element fully visible.
 */
export function setupPageMotion(root: HTMLElement, reveal: boolean): () => void {
  if (reducedMotion() || !root.animate || !('IntersectionObserver' in window)) return () => {};
  const anims: Animation[] = [];
  let pending: HTMLElement[] = [];
  let io: IntersectionObserver | null = null;

  if (reveal) {
    root.querySelectorAll<HTMLElement>('[data-hero]').forEach((el, i) =>
      anims.push(
        el.animate(
          [
            { opacity: 0, transform: 'translateY(10px)', filter: 'blur(4px)' },
            { opacity: 1, transform: 'none', filter: 'blur(0)' },
          ],
          { duration: 800, delay: 40 + i * 70, easing: EASE, fill: 'backwards' },
        ),
      ),
    );
    // Only hide what starts below the fold; anything already on screen stays put.
    pending = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight * 0.9,
    );
    pending.forEach((el) => (el.style.opacity = '0'));
    const observer = new IntersectionObserver(
      (entries) => {
        let n = 0;
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target as HTMLElement;
          observer.unobserve(el);
          el.style.opacity = '';
          el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], {
            duration: 700,
            delay: n++ * 50,
            easing: EASE,
            fill: 'backwards',
          });
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );
    pending.forEach((el) => observer.observe(el));
    io = observer;
  }

  const counter = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const el = en.target as HTMLElement;
        counter.unobserve(el);
        if (el.hasAttribute('data-decode')) decode(el);
        else countUp(el);
      }),
    { threshold: 0.75 },
  );
  root.querySelectorAll<HTMLElement>('[data-decode],[data-count]').forEach((el) => counter.observe(el));

  const revealAll = () => pending.forEach((el) => (el.style.opacity = ''));
  window.addEventListener('beforeprint', revealAll);

  return () => {
    anims.forEach((a) => a.cancel());
    io?.disconnect();
    counter.disconnect();
    revealAll();
    window.removeEventListener('beforeprint', revealAll);
  };
}
