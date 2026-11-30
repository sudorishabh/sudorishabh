'use client';

import { useLayoutEffect } from 'react';

/*
  Counted, so overlays can stack (a gallery opened from the command menu,
  say) and the page only scrolls again once the last one closes.
*/
let locks = 0;

function lock(): () => void {
  if (locks++ === 0) document.body.style.overflow = 'hidden';
  return () => {
    if (--locks === 0) document.body.style.overflow = '';
  };
}

/** Stops the page behind an overlay from scrolling while `active` is true. */
export function useScrollLock(active: boolean) {
  useLayoutEffect(() => (active ? lock() : undefined), [active]);
}
