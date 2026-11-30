'use client';

import { useEffect, useRef } from 'react';
import { profile } from '@/content/portfolio';
import { hasSection } from '@/content/sections';
import { site } from '@/lib/config';
import { setupPageMotion } from '@/lib/motion';
import { Backdrop } from '@/components/backdrop';
import { SpectrumBar } from '@/components/spectrum-bar';
import { Experience } from './experience';
import { Hero } from './hero';
import { NowSection } from './now';
import { OpenSource } from './open-source';
import { Stack } from './stack';
import { Work } from './work';

/**
 * The one-page portfolio. Owns everything that crosses sections: page motion
 * now, and the overlays (command menu, résumé, gallery) as they arrive.
 */
export function Portfolio() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => (rootRef.current ? setupPageMotion(rootRef.current, site.scrollReveal) : undefined), []);

  return (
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
          <NowSection />
          {hasSection('skills') && <Stack />}
          {hasSection('work') && <Work />}
          {hasSection('opensource') && <OpenSource />}
          {hasSection('experience') && <Experience />}
        </main>

        <SpectrumBar className='mt-24' />
        <footer className='flex flex-wrap justify-between gap-x-6 gap-y-2 pt-5 pb-[120px] text-[12.5px] text-fg-subtle'>
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <p>{profile.signoff}</p>
        </footer>
      </div>
    </div>
  );
}
