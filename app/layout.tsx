import type { Metadata, Viewport } from 'next';
import { Instrument_Serif, JetBrains_Mono, Mona_Sans } from 'next/font/google';
import { profile, socials } from '@/content/portfolio';
import { site } from '@/lib/config';
import { themeColor, themeInitScript, themeStyleSheet } from '@/lib/theme/palette';
import { ThemeProvider } from '@/lib/theme/provider';
import { isExternal } from '@/lib/utils';
import './globals.css';

const sans = Mona_Sans({ subsets: ['latin'], axes: ['wdth'], variable: '--font-mona-sans', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-jetbrains-mono', display: 'swap' });
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

const origin = `https://${profile.site}`;
const title = `${profile.name} — ${profile.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title,
  description: profile.intro,
  authors: [{ name: profile.name, url: origin }],
  openGraph: { type: 'website', url: origin, siteName: profile.site, title, description: profile.intro },
  twitter: { card: 'summary', title, description: profile.intro },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: themeColor(site.defaultTheme),
};

/** schema.org Person, so search engines can tie the profiles to the site. */
const personJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.role,
  url: origin,
  email: `mailto:${profile.email}`,
  sameAs: socials.filter((s) => isExternal(s.href)).map((s) => s.href),
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    /* The init script may add `.light` before hydration, so the class is expected to differ. */
    <html
      lang='en'
      suppressHydrationWarning
      className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeStyleSheet() }} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{ __html: personJsonLd }}
        />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
