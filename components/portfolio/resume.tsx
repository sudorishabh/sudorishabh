'use client';

import { useEffect, useRef } from 'react';
import { achievements, education, experience, profile, projects, skills, socials } from '@/content/portfolio';
import { useViewportWidth } from '@/lib/hooks';
import { reducedMotion, stripUrl } from '@/lib/utils';
import { SpectrumBar } from '@/components/spectrum-bar';

/** Letter width at 96dpi; the sheet is laid out at print size and zoomed down to fit. */
const SHEET_W = 816;

const H3 = 'border-b border-[#E4E2DB] pb-[7px] font-mono text-[11px] leading-[1.4] font-medium tracking-[0.08em] text-[#77766F] uppercase';
const META = 'font-mono text-[11.5px] leading-[1.5] font-medium text-[#77766F]';
const ROW_HEAD = 'flex items-baseline justify-between gap-3';
const DATE = 'flex-none font-mono text-[12px] leading-none font-medium text-[#77766F]';

/**
 * Printable résumé generated from the portfolio data. Always in the DOM
 * (hidden when closed) so ⌘P on the portfolio prints it. Colours are fixed,
 * not themed: it is a sheet of paper in both themes.
 */
export function Resume({ open, onClose }: { open: boolean; onClose: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const zoom = Math.min(1, (useViewportWidth(SHEET_W + 24) - 24) / SHEET_W);

  useEffect(() => {
    if (!open) return;
    const returnTo = document.activeElement as HTMLElement | null;
    if (overlayRef.current) overlayRef.current.scrollTop = 0;
    closeRef.current?.focus({ preventScroll: true });
    if (!reducedMotion())
      sheetRef.current?.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], {
        duration: 420,
        easing: 'cubic-bezier(.2,.7,.2,1)',
      });
    return () => returnTo?.focus?.({ preventScroll: true });
  }, [open]);

  const links = [profile.site, ...socials.filter((s) => s.label === 'GitHub' || s.label === 'LinkedIn').map((s) => stripUrl(s.href))];
  const updated = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(new Date());

  return (
    <div
      ref={overlayRef}
      data-cv=''
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className='fixed inset-0 z-[95] overflow-y-auto overscroll-contain bg-bg/86 backdrop-blur-[12px]'
      style={{ display: open ? 'block' : 'none' }}>
      <div
        data-cv-bar=''
        className='pointer-events-none sticky top-0 z-[1] mx-auto flex max-w-[848px] flex-wrap items-center justify-between gap-x-4 gap-y-2.5 p-3.5 px-4'>
        <p className='text-[14px] text-fg'>
          <span className='font-medium'>Résumé</span> <span className='text-fg-subtle'>— generated from this site, so it’s never out of date</span>
        </p>
        <div className='pointer-events-auto flex items-center gap-1.5'>
          <button
            type='button'
            onClick={() => window.print()}
            className='inline-flex h-[34px] items-center gap-[7px] rounded-full bg-accent pr-3.5 pl-3 text-[13px] font-medium text-on-accent shadow-[0_10px_24px_-12px_var(--accent)] transition-opacity duration-200 hover:opacity-88'>
            <svg
              width='13'
              height='13'
              viewBox='0 0 24 24'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.9'
              strokeLinecap='round'
              strokeLinejoin='round'
              aria-hidden='true'>
              <path d='M12 4v11M7 10l5 5 5-5M5 20h14' />
            </svg>
            Print or save PDF
          </button>
          <button
            ref={closeRef}
            type='button'
            onClick={onClose}
            className='inline-flex h-[34px] items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 text-[13px] font-medium text-fg transition-colors duration-200 hover:bg-surface-2'>
            Close
            <kbd className='font-mono text-[10px] leading-none font-medium text-fg-subtle'>esc</kbd>
          </button>
        </div>
      </div>

      <article
        ref={sheetRef}
        data-cv-sheet=''
        aria-label={`Résumé of ${profile.name}`}
        className='mx-auto mt-1 mb-14 flex min-h-[1056px] w-[816px] flex-col rounded-md bg-white px-[52px] pt-10 pb-[26px] font-sans text-[14.5px] leading-[1.5] text-[#161615] shadow-[0_40px_100px_-40px_rgba(0,0,0,0.55),0_0_0_1px_rgba(0,0,0,0.06)]'
        style={{ zoom }}>
        <header className='flex items-end justify-between gap-6'>
          <div className='flex flex-col gap-1'>
            <h2 className='text-[32px] leading-[1.1] font-medium tracking-[-0.035em] text-[#161615]'>{profile.name}</h2>
            <p className='text-[15.5px] text-[#55544F]'>
              {profile.role} · {profile.location}
            </p>
          </div>
          <ul className='flex flex-col items-end gap-px font-mono text-[12px] leading-[1.55] font-medium text-[#55544F]'>
            <li>{profile.email}</li>
            {links.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </header>
        <SpectrumBar className='mt-4 mb-3.5' />
        <p className='text-[15.5px] leading-[1.6] text-pretty text-[#2E2D2A]'>{profile.intro}</p>

        <div className='mt-[18px] grid flex-1 grid-cols-[minmax(0,1fr)_206px] gap-9'>
          <div className='flex flex-col gap-[18px]'>
            {experience.length > 0 && (
              <section className='flex flex-col gap-2.5'>
                <h3 className={H3}>Experience</h3>
                {experience.map((e) => (
                  <div
                    key={e.company + e.period}
                    className='flex flex-col gap-0.5'>
                    <div className={ROW_HEAD}>
                      <p className='text-[15px] font-medium text-[#161615]'>
                        {e.role} <span className='font-normal text-[#77766F]'>·</span> {e.company}
                      </p>
                      <span className={DATE}>{e.period}</span>
                    </div>
                    <p className='text-[14px] leading-[1.55] text-pretty text-[#45443F]'>{e.summary}</p>
                  </div>
                ))}
              </section>
            )}
            {projects.length > 0 && (
              <section className='flex flex-col gap-2.5'>
                <h3 className={H3}>Selected projects</h3>
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className='flex flex-col gap-0.5'>
                    <div className={ROW_HEAD}>
                      <p className='text-[15px] font-medium text-[#161615]'>
                        {p.title} <span className='font-normal text-[#77766F]'>— {p.kind}</span>
                      </p>
                      <span className={DATE}>{p.year}</span>
                    </div>
                    <p className='text-[14px] leading-[1.55] text-pretty text-[#45443F]'>{p.description}</p>
                    <p className={META}>
                      {p.tech.join(' / ')} · {p.domain}
                    </p>
                  </div>
                ))}
              </section>
            )}
          </div>
          <aside className='flex flex-col gap-6'>
            <section className='flex flex-col gap-[11px]'>
              <h3 className={H3}>Skills</h3>
              {skills.map((c) => (
                <div
                  key={c.category}
                  className='flex flex-col gap-px'>
                  <p className='text-[12.5px] font-medium text-[#161615]'>{c.category}</p>
                  <p className='text-[13px] leading-[1.5] text-[#45443F]'>{c.items.map((i) => i.name).join(', ')}</p>
                </div>
              ))}
            </section>
            {education.length > 0 && (
              <section className='flex flex-col gap-[11px]'>
                <h3 className={H3}>Education</h3>
                {education.map((ed) => (
                  <div
                    key={ed.school}
                    className='flex flex-col gap-px'>
                    <p className='text-[13.5px] font-medium text-[#161615]'>{ed.degree}</p>
                    <p className='text-[13px] text-[#45443F]'>{ed.school}</p>
                    <p className={META}>{ed.period}</p>
                  </div>
                ))}
              </section>
            )}
            {achievements.length > 0 && (
              <section className='flex flex-col gap-[11px]'>
                <h3 className={H3}>Certifications &amp; talks</h3>
                {achievements.map((a) => (
                  <div
                    key={a.title}
                    className='flex flex-col gap-px'>
                    <p className='text-[13px] leading-[1.45] text-pretty text-[#161615]'>{a.title}</p>
                    <p className='text-[12px] text-[#77766F]'>
                      {a.issuer} · {a.year}
                    </p>
                  </div>
                ))}
              </section>
            )}
          </aside>
        </div>

        <footer className='mt-3 flex justify-between gap-4 border-t border-[#E4E2DB] pt-2.5 font-mono text-[11px] leading-[1.4] font-medium text-[#77766F]'>
          <span>{profile.site}</span>
          <span suppressHydrationWarning>Updated {updated}</span>
        </footer>
      </article>
    </div>
  );
}
