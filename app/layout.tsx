import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Instrument_Serif } from 'next/font/google';
import { site } from '@/lib/config';
import { themeColor, themeInitScript, themeStyleSheet } from '@/lib/theme/palette';
import { ThemeProvider } from '@/lib/theme/provider';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-geist-mono', display: 'swap' });
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rishabh Negi',
  description: 'Software engineer.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: themeColor(site.defaultTheme),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    /* The init script may add `.light` before hydration, so the class is expected to differ. */
    <html
      lang='en'
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${serif.variable}`}>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeStyleSheet() }} />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript() }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
