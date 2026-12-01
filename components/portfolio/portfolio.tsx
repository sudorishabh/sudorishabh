'use client';

import Link from 'next/link';
import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { profile } from '@/content/portfolio';
import { SCRAPS } from '@/content/scraps';
import { hasSection } from '@/content/sections';
import { site } from '@/lib/config';
import { buildContrib, type ContributionDay } from '@/lib/contrib';
import { ContribProvider } from '@/lib/contrib-context';
import { clearHash, useHash } from '@/lib/hooks';
import { setupPageMotion } from '@/lib/motion';
import { useScrollLock } from '@/lib/scroll-lock';
import { copyText, reducedMotion } from '@/lib/utils';
import { Backdrop } from '@/components/backdrop';
import { SpectrumBar } from '@/components/spectrum-bar';
import { AskPortfolio, type AskHandle } from './ask';
import { CommandPalette } from './command-palette';
import { Contact } from './contact';
import { Dock } from './dock';
import { Experience } from './experience';
import { Hero } from './hero';
import { NowSection } from './now';
import { OpenSource } from './open-source';
import { Resume } from './resume';
import { Stack } from './stack';
import { Work } from './work';
import { WritingList } from './writing-list';

/**
 * The one-page portfolio. Owns everything that crosses sections: page motion,
 * the copied-email state, the overlays and the global keyboard shortcuts.
 */
export function Portfolio({ contributions, askEnabled }: { contributions: ContributionDay[] | null; askEnabled: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const askRef = useRef<AskHandle>(null);
  const contrib = useMemo(() => buildContrib(contributions), [contributions]);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [palette, setPalette] = useState<{ open: boolean; mode: 'menu' | 'term' }>({ open: false, mode: 'menu' });
  const timers = useRef({ copy: 0, toast: 0 });
  const galleryOpen = useRef(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  /** The résumé is an overlay addressed by #cv, so links, Back and shared URLs all work. */
  const hash = useHash();
  const builtInCV = profile.resumeUrl === '#cv';
  const cvOpen = builtInCV && hash === '#cv';

  useScrollLock(palette.open || cvOpen);

  useEffect(() => (rootRef.current ? setupPageMotion(rootRef.current, site.scrollReveal) : undefined), []);

  useEffect(() => {
    const t = timers.current;
    return () => {
      clearTimeout(t.copy);
      clearTimeout(t.toast);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(timers.current.toast);
    timers.current.toast = window.setTimeout(() => setToast(''), 1800);
  }, []);

  const copyEmail = useCallback(async () => {
    await copyText(profile.email);
    setCopied(true);
    showToast('Email copied');
    clearTimeout(timers.current.copy);
    timers.current.copy = window.setTimeout(() => setCopied(false), 2000);
  }, [showToast]);

  const goTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    const top = el ? el.getBoundingClientRect().top + window.scrollY - 24 : 0;
    window.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, []);

  const openPalette = useCallback((mode: 'menu' | 'term' = 'menu') => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setPalette({ open: true, mode });
  }, []);

  /** `restore` returns focus to whatever opened the menu; skipped when a command scrolled the page. */
  const closePalette = useCallback((restore = true) => {
    setPalette((p) => ({ ...p, open: false }));
    if (restore) lastFocus.current?.focus?.({ preventScroll: true });
  }, []);

  const openCV = useCallback(() => {
    window.location.hash = 'cv';
  }, []);

  const onGalleryChange = useCallback((open: boolean) => {
    galleryOpen.current = open;
  }, []);

  // ⌘K / Ctrl K toggles the menu, "/" opens it, "`" opens the terminal, Esc closes.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (galleryOpen.current) return;
    if (cvOpen) {
      if (e.key === 'Escape') {
        e.preventDefault();
        clearHash();
      }
      return;
    }
    const k = (e.key || '').toLowerCase();
    if ((e.metaKey || e.ctrlKey) && k === 'k') {
      e.preventDefault();
      if (palette.open) closePalette();
      else openPalette();
      return;
    }
    if (e.key === 'Escape' && palette.open) {
      e.preventDefault();
      closePalette();
      return;
    }
    const t = e.target as HTMLElement | null;
    const typing = !!t && (/^(input|textarea|select)$/i.test(t.tagName || '') || t.isContentEditable);
    if (!palette.open && !typing && !e.metaKey && !e.ctrlKey && (e.key === '/' || e.key === '`')) {
      e.preventDefault();
      openPalette(e.key === '`' ? 'term' : 'menu');
    }
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <ContribProvider value={contrib}>
      <div
        ref={rootRef}
        data-pf-root=''
        className='relative min-h-screen overflow-x-clip'>
        <a
          href='#main'
          className='fixed top-3 -left-[9999px] z-[100] rounded-full bg-fg px-3.5 py-2 text-[13px] font-medium text-bg focus:left-4'>
          Skip to content
        </a>
        <Backdrop />

        <div className='relative mx-auto max-w-[808px] px-5'>
          <main id='main'>
            <Hero />
            {askEnabled && (
              <AskPortfolio
                ref={askRef}
                goTo={goTo}
              />
            )}
            <NowSection />
            {hasSection('skills') && <Stack />}
            {hasSection('work') && <Work onGalleryChange={onGalleryChange} />}
            {hasSection('opensource') && <OpenSource />}
            {hasSection('experience') && <Experience />}
            {hasSection('writing') && <WritingList />}
            <Contact
              copied={copied}
              onCopy={copyEmail}
            />
          </main>

          <SpectrumBar className='mt-24' />
          <footer className='flex flex-wrap justify-between gap-x-6 gap-y-2 pt-5 pb-[120px] text-[12.5px] text-fg-subtle'>
            <p>
              © {new Date().getFullYear()} {profile.name}
            </p>
            <div className='flex flex-wrap gap-x-5 gap-y-2'>
              {SCRAPS.length > 0 && (
                <Link
                  href='/scraps'
                  className='text-fg-muted transition-colors duration-200 hover:text-fg'>
                  Scraps →
                </Link>
              )}
              <p>{profile.signoff}</p>
            </div>
          </footer>
        </div>

        <Dock
          toast={toast}
          onOpenPalette={() => openPalette()}
        />
        {palette.open && (
          <CommandPalette
            mode={palette.mode}
            onClose={closePalette}
            actions={{
              goTo,
              copyEmail,
              openCV: builtInCV ? openCV : undefined,
              ask: askEnabled ? (q) => askRef.current?.ask(q) : undefined,
              focusAsk: askEnabled ? () => askRef.current?.focus() : undefined,
            }}
          />
        )}
        {builtInCV && (
          <Resume
            open={cvOpen}
            onClose={clearHash}
          />
        )}
      </div>
    </ContribProvider>
  );
}
