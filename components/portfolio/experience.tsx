'use client';

/* eslint-disable @next/next/no-img-element -- small optional logos layered over monogram tiles */
import { achievements, education, experience } from '@/content/portfolio';
import { sectionNumber } from '@/content/sections';
import { logoFor, tile } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { LogoImg } from '@/components/logo-img';
import { MONO_LABEL, SectionHeader, Segs } from '@/components/section-header';

function Roles() {
  return (
    <div className='relative pl-[52px]'>
      <span
        aria-hidden='true'
        className='absolute top-3 bottom-1.5 left-[17px] w-px'
        style={{ background: 'linear-gradient(var(--c4),var(--line-strong) 30%,var(--line-strong) 78%,transparent)' }}
      />
      <ol className='flex flex-col gap-8'>
        {experience.map((e, i) => {
          const t = tile(e.company, [3, 4, 5, 1, 2][i % 5]);
          return (
            <li
              key={e.company + e.period}
              data-reveal=''
              className='relative flex flex-col gap-1'>
              <span
                aria-hidden='true'
                className='absolute -top-[5px] -left-[52px] grid size-[34px] place-items-center rounded-[10px] text-[12px] leading-none font-semibold tracking-[-0.02em]'
                style={{ background: t.bg, color: t.fg, boxShadow: `0 0 0 5px var(--bg), inset 0 0 0 1px ${t.line}` }}>
                {t.mono}
                {e.logo && (
                  <img
                    src={e.logo}
                    alt=''
                    className='absolute inset-0 size-full rounded-[10px] object-contain'
                  />
                )}
                {e.current && (
                  <span className='absolute -top-[3px] -right-[3px] grid place-items-center rounded-full shadow-[0_0_0_2px_var(--bg)]'>
                    <span className='size-[9px] animate-pulse-ring rounded-full bg-accent' />
                  </span>
                )}
              </span>
              <div className='flex items-baseline justify-between gap-4'>
                <h3 className='text-[15px] leading-[1.45] font-medium tracking-[-0.01em]'>
                  {e.role} <span className='font-normal text-fg-subtle'>at</span> {e.company}
                </h3>
                <span className={`flex-none font-mono text-[11.5px] leading-none font-medium ${e.current ? 'text-c4' : 'text-fg-subtle'}`}>{e.period}</span>
              </div>
              <p className='text-[14.5px] leading-[1.65] text-pretty text-fg-muted'>
                <Segs text={e.summary} />
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Education() {
  return (
    <div
      data-reveal=''
      className='flex flex-col gap-2.5'>
      <h3 className={`${MONO_LABEL} tracking-[0.06em] text-fg-subtle uppercase`}>Education</h3>
      <ul className='border-b border-line'>
        {education.map((ed) => {
          const t = tile(ed.school, 5, ed.short);
          return (
            <li
              key={ed.school}
              className='flex gap-3 border-t border-line py-3'>
              <span
                aria-hidden='true'
                className='relative mt-px grid size-[30px] flex-none place-items-center rounded-lg font-mono text-[9px] leading-none font-bold tracking-[-0.02em]'
                style={{ background: t.bg, color: t.fg, boxShadow: `inset 0 0 0 1px ${t.line}` }}>
                {t.mono}
                {ed.logo && (
                  <img
                    src={ed.logo}
                    alt=''
                    className='absolute inset-0 size-full rounded-lg object-contain'
                  />
                )}
              </span>
              <div className='flex min-w-0 flex-1 flex-col gap-[3px]'>
                <div className='flex items-baseline justify-between gap-4'>
                  <span className='text-[14px] font-medium text-fg'>{ed.degree}</span>
                  <span className='flex-none font-mono text-[11.5px] leading-none font-medium text-fg-subtle'>{ed.period}</span>
                </div>
                <span className='text-[13px] text-fg-subtle'>{ed.school}</span>
                <p className='mt-1.5 text-[13.5px] leading-[1.6] text-pretty text-fg-muted'>{ed.note}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Achievements() {
  const { dark } = useTheme();
  return (
    <div
      data-reveal=''
      className='flex flex-col gap-2.5'>
      <h3 className={`${MONO_LABEL} tracking-[0.06em] text-fg-subtle uppercase`}>Certifications &amp; talks</h3>
      <ul className='border-b border-line'>
        {achievements.map((a) => {
          const lg = logoFor(a.issuer, dark);
          return (
            <li
              key={a.title}
              className='flex items-center gap-3 border-t border-line py-3'>
              <span
                aria-hidden='true'
                className='relative grid size-[30px] flex-none place-items-center rounded-lg'
                style={{ background: lg.lbg, boxShadow: `inset 0 0 0 1px ${lg.lline}` }}>
                <LogoImg
                  src={lg.logo}
                  size={15}
                  className='block size-[15px]'
                  fallback={
                    <span
                      className='grid place-items-center font-mono text-[9px] leading-none font-bold tracking-[-0.02em]'
                      style={{ color: lg.lc }}>
                      {lg.mono}
                    </span>
                  }
                />
              </span>
              <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                <span className='text-[14px] text-pretty text-fg'>{a.title}</span>
                <span className='text-[13px] text-fg-subtle'>{a.issuer}</span>
              </div>
              <span className='flex-none font-mono text-[11.5px] leading-none font-medium text-fg-subtle'>{a.year}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Roles as a timeline, then education and certifications side by side. Each part hides when empty. */
export function Experience() {
  const extras = education.length > 0 || achievements.length > 0;
  return (
    <section
      id='experience'
      aria-labelledby='exp-title'
      className='scroll-mt-6 pt-24'>
      <div className='flex flex-col gap-7'>
        <SectionHeader
          n={sectionNumber('experience')}
          tone={4}
          id='exp-title'
          title='Experience'
        />
        {experience.length > 0 && <Roles />}
        {extras && (
          <div className={`${experience.length ? 'mt-4' : ''} grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-x-10 gap-y-9`}>
            {education.length > 0 && <Education />}
            {achievements.length > 0 && <Achievements />}
          </div>
        )}
      </div>
    </section>
  );
}
