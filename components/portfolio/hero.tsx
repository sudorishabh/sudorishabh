'use client';

import Image from 'next/image';
import { useRef, type MouseEvent } from 'react';
import { github, profile, socials } from '@/content/portfolio';
import { BRAND } from '@/content/icons';
import { site } from '@/lib/config';
import { contrib } from '@/lib/contrib';
import { useNow } from '@/lib/hooks';
import { socialColor } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { fmtTime } from '@/lib/utils';
import { ArrowUpRight, BrandIcon } from '@/components/icons';
import { MONO_LABEL } from '@/components/section-header';
import { DotMatrix, HEAT_LEGEND, MATRIX_DEFAULT } from './dot-matrix';

interface HeroLink {
  label: string;
  href: string;
  icon: string;
  external: boolean;
}

/** `onOpenCV` adds the Résumé link; without it the hero shows profiles only. */
export function Hero({ onOpenCV }: { onOpenCV?: (e: MouseEvent) => void }) {
  const readRef = useRef<HTMLParagraphElement>(null);
  const { dark } = useTheme();
  const now = useNow();
  const center = site.heroAlign === 'center';
  const links: HeroLink[] = [
    ...socials.filter((s) => s.label === 'GitHub' || s.label === 'LinkedIn').map((s) => ({ ...s, external: true })),
    ...(onOpenCV ? [{ label: 'Résumé', href: profile.resumeUrl, icon: BRAND.resume, external: false }] : []),
  ];

  return (
    <section
      id='top'
      aria-labelledby='hero-title'
      className='pt-[clamp(64px,12vh,120px)]'>
      <DotMatrix readRef={readRef} />
      <div
        data-hero=''
        className={`mt-3.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 ${MONO_LABEL} text-fg-subtle`}>
        {/* Rewritten on hover by the matrix; the server's copy may be a day stale. */}
        <p
          ref={readRef}
          suppressHydrationWarning
          className='min-w-0'>
          {MATRIX_DEFAULT}
        </p>
        <div className='flex items-center gap-[5px]'>
          {contrib && (
            <>
              <span className='mr-0.5'>Less</span>
              {HEAT_LEGEND.map((c) => (
                <span
                  key={c}
                  className='size-[7px] rounded-full'
                  style={{ background: c }}
                />
              ))}
              <span className='mr-3 ml-0.5'>More</span>
            </>
          )}
          <a
            href={github.url}
            target='_blank'
            rel='noopener noreferrer'
            className='inline-flex items-center gap-1 text-fg-muted transition-colors duration-200 hover:text-fg'>
            @{github.username}
            <ArrowUpRight />
          </a>
        </div>
      </div>

      <div
        data-hero=''
        aria-hidden='true'
        className='mt-[22px] h-px bg-line'
      />

      <div
        data-hero=''
        className='mt-9 flex flex-col gap-[26px]'>
        <div className={`flex flex-wrap items-center ${center ? 'flex-col gap-3.5' : 'flex-row gap-x-[18px] gap-y-4'}`}>
          <div
            role='img'
            aria-label={`Portrait of ${profile.name}`}
            className='relative aspect-[4/5] w-[72px] flex-none overflow-hidden rounded-[14px] border border-line-strong shadow-[var(--shadow)]'
            style={{ background: 'radial-gradient(100% 100% at 20% 0%,var(--accent-soft),transparent 70%),var(--surface)' }}>
            <span
              aria-hidden='true'
              className='absolute inset-0 grid place-items-center font-serif text-[22px] text-fg-subtle italic'>
              {profile.initials}
            </span>
            {profile.photo && (
              <Image
                src={profile.photo}
                alt=''
                fill
                sizes='72px'
                priority
                className='object-cover'
              />
            )}
          </div>
          <div className={`flex min-w-0 flex-col gap-[3px] ${center ? 'items-center text-center' : 'items-start text-left'}`}>
            <h1
              id='hero-title'
              className='sr-only'>
              {profile.name} — {profile.role}
            </h1>
            <p className='text-[16px] font-medium tracking-[-0.02em] text-fg'>{profile.role}</p>
            <p className='text-[14px] text-pretty text-fg-muted'>{profile.focusLine}</p>
            <p className={`flex flex-wrap gap-x-3.5 gap-y-1 ${MONO_LABEL} text-fg-subtle ${center ? 'justify-center' : ''}`}>
              <span>{profile.location}</span>
              {now && <span>{fmtTime(now, profile.timezone, profile.tzLabel)}</span>}
            </p>
          </div>
          <ul
            aria-label='Elsewhere'
            className={`flex flex-wrap items-center gap-x-[18px] gap-y-1 ${center ? 'justify-center' : 'ml-auto justify-end'}`}>
            {links.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target={s.external ? '_blank' : undefined}
                  rel={s.external ? 'noopener noreferrer' : undefined}
                  aria-label={s.external ? `${s.label} (opens in a new tab)` : 'View printable résumé'}
                  onClick={s.external ? undefined : onOpenCV}
                  className='inline-flex items-center gap-[7px] text-[13.5px] text-fg-muted transition-colors duration-200 hover:text-fg'>
                  <BrandIcon
                    d={s.icon}
                    color={socialColor(s.label, dark)}
                    className='flex-none'
                  />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={`flex min-w-0 flex-col gap-[22px] ${center ? 'items-center' : 'items-start'}`}>
          <p
            className={`max-w-[58ch] text-[length:clamp(16.5px,2.2vw,17.5px)] leading-[1.7] text-pretty text-fg-muted ${center ? 'text-center' : 'text-left'}`}>
            {profile.intro}
          </p>
          <div className={`flex flex-wrap items-center gap-2 ${center ? 'justify-center' : 'justify-start'}`}>
            <a
              href='#work'
              className='inline-flex h-[38px] items-center gap-[7px] rounded-full bg-accent pr-[15px] pl-[17px] text-[13.5px] font-medium text-on-accent shadow-[0_10px_24px_-12px_var(--accent)] transition-opacity duration-200 hover:text-on-accent hover:opacity-88'>
              View work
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
                <path d='M12 5v14M6 13l6 6 6-6' />
              </svg>
            </a>
            <a
              href='#contact'
              className='inline-flex h-[38px] items-center rounded-full border border-line-strong px-[17px] text-[13.5px] font-medium text-fg transition-colors duration-200 hover:border-fg-subtle hover:bg-surface-2'>
              Get in touch
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
