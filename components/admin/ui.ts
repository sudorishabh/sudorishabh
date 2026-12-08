/* Shared class lists for the admin panel, built on the site's theme tokens. */

export const LABEL = 'font-mono text-[11px] leading-[1.4] font-medium tracking-[0.06em] text-fg-subtle uppercase';

export const INPUT =
  'w-full rounded-[10px] border border-line-strong bg-surface px-3 py-2 text-[14px] text-fg outline-none transition-colors duration-150 placeholder:text-fg-subtle focus:border-accent disabled:opacity-60';

const BUTTON = 'inline-flex h-9 items-center justify-center gap-2 rounded-full px-4 text-[13px] font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50';

export const BUTTON_PRIMARY = `${BUTTON} bg-fg text-bg hover:bg-fg/85`;

export const BUTTON_GHOST = `${BUTTON} border border-line-strong text-fg-muted hover:bg-surface-2 hover:text-fg`;

export const BUTTON_DANGER = `${BUTTON} border border-line-strong text-fg-muted hover:border-[#e5484d] hover:text-[#e5484d]`;

export const CARD = 'rounded-2xl border border-line bg-surface';
