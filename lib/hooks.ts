'use client';

import { useCallback, useSyncExternalStore } from 'react';

const MINUTE = 60_000;

const subscribeMinute = (cb: () => void) => {
  const t = window.setInterval(cb, 15_000);
  return () => clearInterval(t);
};
const currentMinute = () => Math.floor(Date.now() / MINUTE);
const noMinute = () => null;

/**
 * The current time, to the minute, or null during the server render. A clock
 * prerendered at build time would be wrong by the time anyone reads it, and
 * would mismatch on hydration.
 */
export function useNow(): Date | null {
  const minute = useSyncExternalStore(subscribeMinute, currentMinute, noMinute);
  return minute === null ? null : new Date(minute * MINUTE);
}

/** Live media-query match. `serverValue` is what the prerendered HTML assumes. */
export function useMediaQuery(query: string, serverValue: boolean): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

const noSubscribe = () => () => {};
const clientModKey = () => (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? '⌘' : 'Ctrl');
const serverModKey = () => '⌘';

/** The platform's shortcut modifier label: ⌘ on Apple devices, Ctrl elsewhere. */
export function useModKey(): string {
  return useSyncExternalStore(noSubscribe, clientModKey, serverModKey);
}

const subscribeHash = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

/** The URL hash (with its #), or '' during the server render. */
export function useHash(): string {
  return useSyncExternalStore(
    subscribeHash,
    () => window.location.hash,
    () => '',
  );
}

/** Drops the hash without adding a history entry or jumping the scroll position. */
export function clearHash() {
  if (!window.location.hash) return;
  window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

const subscribeResize = (cb: () => void) => {
  window.addEventListener('resize', cb, { passive: true });
  return () => window.removeEventListener('resize', cb);
};

/** Viewport width, or `serverValue` during the server render. */
export function useViewportWidth(serverValue: number): number {
  return useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth,
    () => serverValue,
  );
}
