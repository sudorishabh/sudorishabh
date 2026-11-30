'use client';

import { useSyncExternalStore } from 'react';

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
