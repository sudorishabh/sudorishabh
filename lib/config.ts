export type ThemeName = 'dark' | 'light';
export type Palette = 'spectrum' | 'sunset' | 'ocean' | 'candy';

export interface SiteConfig {
  /** Five-colour accent palette used on every page. */
  palette: Palette;
  /** Theme for first-time visitors. Their toggle choice is remembered after that. */
  defaultTheme: ThemeName;
  /** 'tinted' shifts the neutral greys toward the palette hue. */
  surface: 'neutral' | 'tinted';
  /** Background behind the portfolio hero. */
  background: 'aurora' | 'grid' | 'plain';
  /** 'brand' shows coloured tech logos, 'mono' shows them flat. */
  logos: 'brand' | 'mono';
  heroAlign: 'left' | 'center';
  /** Entrance and scroll-reveal animations on the portfolio. */
  scrollReveal: boolean;
  writing: { showExcerpts: boolean; groupByYear: boolean; readerSize: 'regular' | 'large' };
  scraps: { layout: 'wall' | 'board'; tilt: number };
}

export const site: SiteConfig = {
  palette: 'spectrum',
  defaultTheme: 'dark',
  surface: 'neutral',
  background: 'aurora',
  logos: 'brand',
  heroAlign: 'left',
  scrollReveal: true,
  writing: { showExcerpts: true, groupByYear: true, readerSize: 'regular' },
  scraps: { layout: 'wall', tilt: 2.5 },
};

/** localStorage key for the visitor's theme choice. */
export const THEME_STORAGE_KEY = 'pf-theme';
