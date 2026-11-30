import { site } from '@/lib/config';
import { TECH } from '@/content/icons';

/** Relative luminance of a 6-digit hex colour (no #). */
const hexLum = (x: string): number => {
  const c = [0, 2, 4].map((i) => {
    const v = parseInt(x.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};

const rgba = (x: string, a: number): string =>
  `rgba(${[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)).join(',')},${a})`;

export const initials = (name: string): string =>
  name
    .split(/[\s.]+/)
    .map((w) => w.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase();

export interface LogoInfo {
  /** Simple Icons CDN url, or undefined when the tech has no icon (monogram tile instead). */
  logo?: string;
  mono: string;
  mono1: string;
  /** Brand colour adjusted for contrast against the current theme. */
  lc: string;
  fbBg: string;
  fbFg: string;
  lbg: string;
  lline: string;
}

export function logoFor(name: string, dark: boolean): LogoInfo {
  const entry = TECH[name];
  const slug = entry?.[0] ?? null;
  let hex = entry?.[1] || (dark ? 'A3A29C' : '4F4E49');
  if (site.logos === 'mono') hex = dark ? 'B5B4AE' : '3F3E3A';
  else {
    const l = hexLum(hex);
    // Near-black brands vanish on the dark theme; near-white ones on the light theme.
    if (dark && l < 0.07) hex = 'EDECE8';
    else if (!dark && l > 0.5) {
      const src = hex;
      hex = [0, 2, 4]
        .map((i) => Math.round(parseInt(src.slice(i, i + 2), 16) * 0.68).toString(16).padStart(2, '0'))
        .join('');
    }
  }
  const label = entry?.[2] || initials(name);
  return {
    logo: slug ? `https://cdn.simpleicons.org/${slug}/${hex}` : undefined,
    mono: label,
    mono1: label.charAt(0),
    lc: '#' + hex,
    fbBg: '#' + hex,
    fbFg: hexLum(hex) > 0.36 ? '#0A0A0B' : '#FFFFFF',
    lbg: rgba(hex, dark ? 0.1 : 0.08),
    lline: rgba(hex, dark ? 0.26 : 0.22),
  };
}

/** Coloured monogram tile used for companies and schools. */
export function tile(name: string, tone: number, mono?: string) {
  const flat = site.logos === 'mono';
  const cv = `var(--c${tone})`;
  return {
    mono: mono || initials(name),
    bg: flat ? 'var(--surface-2)' : `color-mix(in oklch, ${cv} 16%, var(--bg))`,
    fg: flat ? 'var(--fg-muted)' : cv,
    line: flat ? 'var(--line-strong)' : `color-mix(in oklch, ${cv} 40%, transparent)`,
  };
}

export function socialColor(label: string, dark: boolean): string {
  if (site.logos === 'mono') return 'var(--fg-muted)';
  const tones: Record<string, string> = { LinkedIn: dark ? '#3B8FE6' : '#0A66C2', Writing: 'var(--c4)', 'Résumé': 'var(--c1)' };
  return tones[label] ?? 'var(--fg)';
}
