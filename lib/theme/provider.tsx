'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { site, THEME_STORAGE_KEY, type ThemeName } from '@/lib/config';
import { themeColor } from '@/lib/theme/palette';
import { reducedMotion } from '@/lib/utils';

/*
  The class on <html> is the source of truth: the init script in the layout
  sets it before React loads, and this store only reads it. That keeps the
  server render, the first paint and the hydrated tree in agreement.
*/
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
const readTheme = (): ThemeName => (document.documentElement.classList.contains('light') ? 'light' : 'dark');
const serverTheme = (): ThemeName => site.defaultTheme;

function applyTheme(theme: ThemeName) {
  document.documentElement.classList.toggle('light', theme === 'light');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor(theme));
  flushSync(() => listeners.forEach((fn) => fn()));
}

interface ThemeContextValue {
  theme: ThemeName;
  dark: boolean;
  /** Toggle light/dark. Pass the clicked element to grow the circular reveal from it. */
  toggle: (origin?: Element | null) => void;
  setTheme: (theme: ThemeName, origin?: Element | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ViewTransitionLike = { ready: Promise<void>; finished: Promise<void> };
type StartViewTransition = (cb: () => void) => ViewTransitionLike;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, readTheme, serverTheme);

  const setTheme = useCallback((next: ThemeName, origin?: Element | null) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
    const start = (document as Document & { startViewTransition?: StartViewTransition }).startViewTransition;
    if (!start || reducedMotion()) {
      applyTheme(next);
      return;
    }
    const r = origin?.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const x = r && r.width ? r.left + r.width / 2 : vw / 2;
    const y = r && r.width ? r.top + r.height / 2 : vh / 2;
    document.body.style.transition = 'none';
    const vt = start.call(document, () => applyTheme(next));
    vt.ready
      .then(() => {
        const R = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y));
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
          { duration: 700, easing: 'cubic-bezier(.6,.05,.25,1)', pseudoElement: '::view-transition-new(root)' },
        );
      })
      .catch(() => {});
    vt.finished.finally(() => {
      document.body.style.transition = '';
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      dark: theme === 'dark',
      setTheme,
      toggle: (origin) => setTheme(theme === 'dark' ? 'light' : 'dark', origin),
    }),
    [theme, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
