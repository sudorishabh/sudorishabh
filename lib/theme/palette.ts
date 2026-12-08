import { site, THEME_STORAGE_KEY, type ThemeName } from '@/lib/config';

/*
  Every colour on the site is a CSS variable produced here. The layout renders
  both themes into one stylesheet on the server, so the first paint is already
  correct and switching theme is a single class flip on <html>.
*/

/** oklch hues for c1–c5. c1 is the primary accent. */
const PALETTES: Record<string, { hues: number[]; c: number; tint: number }> = {
  spectrum: { hues: [25, 75, 150, 235, 300], c: 0.14, tint: 285 },
  sunset: { hues: [35, 70, 0, 330, 300], c: 0.15, tint: 30 },
  ocean: { hues: [215, 185, 250, 155, 280], c: 0.12, tint: 235 },
  candy: { hues: [350, 305, 200, 140, 80], c: 0.15, tint: 330 },
};

type Vars = Record<string, string>;

const NEUTRAL: Record<ThemeName, Vars> = {
  dark: {
    '--bg': '#0A0A0B', '--surface': '#111113', '--surface-2': '#19191C', '--line': '#202024', '--line-strong': '#2E2E33',
    '--fg': '#EDECE8', '--fg-muted': '#A3A29C', '--fg-subtle': '#85847E', '--dot': 'rgba(237,236,232,0.07)',
    '--shadow': '0 30px 60px -30px rgba(0,0,0,0.8)',
  },
  light: {
    '--bg': '#F7F6F2', '--surface': '#FFFFFF', '--surface-2': '#EEECE6', '--line': '#E5E3DC', '--line-strong': '#D4D1C8',
    '--fg': '#121211', '--fg-muted': '#4F4E49', '--fg-subtle': '#6B6A64', '--dot': 'rgba(18,18,17,0.07)',
    '--shadow': '0 30px 60px -30px rgba(60,45,30,0.25)',
  },
};

/** Surfaces for the scraps board, shared by both surface modes. */
const BOARD: Record<ThemeName, Vars> = {
  dark: { '--board': '#0F0F11', '--card': '#19191C', '--polaroid': '#232327', '--pin': '0 18px 30px -18px rgba(0,0,0,0.9)' },
  light: { '--board': '#ECEAE3', '--card': '#FFFFFF', '--polaroid': '#FFFFFF', '--pin': '0 16px 28px -18px rgba(60,45,30,0.4)' },
};

function tinted(dark: boolean, h: number): Vars {
  const o = (l: number, c: number, a?: number) => `oklch(${l} ${c} ${h}${a ? ' / ' + a : ''})`;
  return dark
    ? {
        '--bg': o(0.17, 0.03), '--surface': o(0.2, 0.032), '--surface-2': o(0.24, 0.035), '--line': o(0.27, 0.035), '--line-strong': o(0.34, 0.04),
        '--fg': o(0.96, 0.012), '--fg-muted': o(0.8, 0.025), '--fg-subtle': o(0.68, 0.03), '--dot': o(0.96, 0.012, 0.08),
        '--shadow': '0 30px 60px -30px rgba(0,0,0,0.8)',
      }
    : {
        '--bg': o(0.975, 0.014), '--surface': o(0.995, 0.006), '--surface-2': o(0.945, 0.02), '--line': o(0.91, 0.022), '--line-strong': o(0.86, 0.028),
        '--fg': o(0.2, 0.025), '--fg-muted': o(0.42, 0.035), '--fg-subtle': o(0.52, 0.035), '--dot': o(0.2, 0.025, 0.08),
        '--shadow': '0 30px 60px -30px ' + o(0.3, 0.06, 0.3),
      };
}

export function themeVars(theme: ThemeName): Vars {
  const dark = theme === 'dark';
  const pal = PALETTES[site.palette] ?? PALETTES.spectrum;
  const vars: Vars = { ...(site.surface === 'tinted' ? tinted(dark, pal.tint) : NEUTRAL[theme]), ...BOARD[theme] };
  const L = dark ? 0.78 : 0.54;
  const C = (dark ? pal.c : pal.c + 0.02).toFixed(3);
  const soft = dark ? 0.16 : 0.13;
  pal.hues.forEach((h, i) => {
    vars[`--c${i + 1}`] = `oklch(${L} ${C} ${h})`;
    vars[`--c${i + 1}-soft`] = `oklch(${L} ${C} ${h} / ${soft})`;
  });
  const a = `oklch(${L} ${C} ${pal.hues[0]}`;
  vars['--accent'] = a + ')';
  vars['--accent-soft'] = `${a} / ${soft})`;
  vars['--glow'] = `${a} / ${dark ? 0.1 : 0.12})`;
  vars['--on-accent'] = dark ? '#0A0A0B' : '#FFFFFF';
  vars['--aur'] = dark ? '34%' : '24%';
  return vars;
}

const block = (selector: string, theme: ThemeName) =>
  `${selector}{color-scheme:${theme};${Object.entries(themeVars(theme))
    .map(([k, v]) => `${k}:${v}`)
    .join(';')}}`;

/** Both themes as one stylesheet: dark on :root, light under :root.light. */
export function themeStyleSheet(): string {
  return block(':root', 'dark') + block(':root.light', 'light');
}

/** Background colour per theme, for the browser's theme-color meta. */
export const themeColor = (theme: ThemeName): string => themeVars(theme)['--bg'];

/*
  Runs before first paint. The stylesheet defaults to dark, so this only has
  to add `.light` when the visitor (or the site default) asks for it.
*/
export function themeInitScript(): string {
  return `try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(t!=='light'&&t!=='dark')t=${JSON.stringify(site.defaultTheme)};if(t==='light')document.documentElement.classList.add('light')}catch(e){}`;
}
