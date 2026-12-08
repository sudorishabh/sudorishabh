'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { github, profile, socials } from '@/content/portfolio';
import { site } from '@/lib/config';
import { matrixCaption } from '@/lib/contrib';
import { useContrib } from '@/lib/contrib-context';
import { useNow } from '@/lib/hooks';
import { fmtTime, isExternal } from '@/lib/utils';
import { ArrowUpRight } from '@/components/icons';
import { MONO_LABEL } from '@/components/section-header';
import { DotMatrix, HEAT_LEGEND } from './dot-matrix';
import { HeroStack } from './hero-stack';

interface HeroLink {
  label: string;
  href: string;
  external: boolean;
}

export function Hero() {
  const readRef = useRef<HTMLParagraphElement>(null);
  const contrib = useContrib();
  const now = useNow();
  const center = site.heroAlign === 'center';
  const links: HeroLink[] = [
    ...socials.filter((s) => s.label === 'GitHub' || s.label === 'LinkedIn').map((s) => ({ label: s.label, href: s.href, external: true })),
    ...(profile.resumeUrl ? [{ label: 'Résumé', href: profile.resumeUrl, external: isExternal(profile.resumeUrl) }] : []),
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
        {/* Rewritten on hover by the matrix. */}
        <p
          ref={readRef}
          className='min-w-0'>
          {matrixCaption(contrib)}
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
            className='relative aspect-square w-[76px] flex-none overflow-hidden rounded-full border border-line-strong shadow-[var(--shadow)]'
            style={{ background: 'radial-gradient(100% 100% at 20% 0%,var(--accent-soft),transparent 70%),var(--surface)' }}>
            <span
              aria-hidden='true'
              className='absolute inset-0 grid place-items-center font-serif text-[24px] text-fg-subtle italic'>
              {profile.initials}
            </span>
            {profile.photo && (
              <Image
                src={profile.photo}
                alt=''
                fill
                sizes='76px'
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
            <p className='text-[17px] font-semibold tracking-[-0.02em] text-fg'>{profile.role}</p>
            <p className='text-[14px] text-pretty text-fg-muted'>{profile.focusLine}</p>
            <p className={`mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 ${MONO_LABEL} text-fg-subtle ${center ? 'justify-center' : ''}`}>
              <span>{profile.location}</span>
              {now && (
                <>
                  <span
                    aria-hidden='true'
                    className='size-[3px] rounded-full bg-fg-subtle'
                  />
                  <span>{fmtTime(now, profile.timezone, profile.tzLabel)}</span>
                </>
              )}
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
                  aria-label={s.external ? `${s.label} (opens in a new tab)` : s.href === '#cv' ? 'View printable résumé' : s.label}
                  className='group inline-flex items-center gap-1 text-[13.5px] text-fg-muted transition-colors duration-200 hover:text-fg'>
                  {s.label}
                  <ArrowUpRight className='flex-none transition-transform duration-200 group-hover:translate-x-px group-hover:-translate-y-px' />
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={`flex min-w-0 flex-col gap-[22px] ${center ? 'items-center' : 'items-start'}`}>
          <p
            className={`w-full text-[length:clamp(16.5px,2.2vw,17.5px)] leading-[1.7] text-pretty text-fg-muted ${center ? 'text-center' : 'text-left'}`}>
            {profile.intro}
          </p>
          <HeroStack center={center} />
          <div className='mt-1 flex w-full flex-wrap items-center justify-center gap-2'>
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
