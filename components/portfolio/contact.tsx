'use client';

import Link from 'next/link';
import type { MouseEvent } from 'react';
import { contactNote, profile, socials } from '@/content/portfolio';
import { sectionNumber } from '@/content/sections';
import { socialColor } from '@/lib/logos';
import { useTheme } from '@/lib/theme/provider';
import { isExternal } from '@/lib/utils';
import { ArrowRight, BrandIcon } from '@/components/icons';
import { SectionHeader } from '@/components/section-header';

const PILL =
  'inline-flex h-[34px] items-center gap-2 rounded-full border border-line-strong pr-[13px] pl-[11px] text-[13.5px] text-fg-muted transition-colors duration-200 hover:border-fg-subtle hover:text-fg';

interface ContactProps {
  copied: boolean;
  onCopy: () => void;
  /** Adds a "View résumé" link that opens the printable résumé. */
  onOpenCV?: (e: MouseEvent) => void;
}

export function Contact({ copied, onCopy, onOpenCV }: ContactProps) {
  const { dark } = useTheme();
  return (
    <section
      id='contact'
      aria-labelledby='contact-title'
      className='scroll-mt-6 pt-24'>
      <div className='flex flex-col gap-5'>
        <SectionHeader
          n={sectionNumber('contact')}
          tone={1}
          id='contact-title'
          title='Contact'
        />
        <div className='flex min-w-0 flex-col gap-[22px]'>
          <p
            data-reveal=''
            className='text-[length:clamp(20px,2.8vw,24px)] leading-[1.3] tracking-[-0.025em] text-balance text-fg'>
            Have an idea worth building? <em className='font-serif text-[1.1em] font-normal text-c1 italic'>Let’s talk.</em>
          </p>
          <p
            data-reveal=''
            className='-mt-2 text-[15px] leading-[1.7] text-pretty text-fg-muted'>
            {contactNote}
          </p>
          <div
            data-reveal=''
            className='flex flex-wrap items-center gap-2'>
            <a
              href={'mailto:' + profile.email}
              className='inline-flex h-10 max-w-full items-center gap-3 rounded-full border border-line-strong bg-surface pr-1.5 pl-4 text-[14px] font-medium text-fg transition-colors duration-200 hover:border-c1'>
              <span className='min-w-0 truncate'>{profile.email}</span>
              <span
                aria-hidden='true'
                className='grid size-7 flex-none place-items-center rounded-full bg-c1 text-on-accent'>
                <ArrowRight />
              </span>
            </a>
            <button
              type='button'
              onClick={onCopy}
              aria-live='polite'
              className='inline-flex h-10 items-center gap-[7px] rounded-full border border-line-strong px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg'>
              {copied ? 'Copied ✓' : 'Copy'}
            </button>
            {onOpenCV && (
              <a
                href={profile.resumeUrl}
                onClick={onOpenCV}
                className='inline-flex h-10 items-center px-2.5 text-[13.5px] font-medium text-fg-muted transition-colors duration-200 hover:text-fg'>
                View résumé
              </a>
            )}
          </div>
          <ul
            data-reveal=''
            aria-label='Elsewhere'
            className='flex flex-wrap gap-2'>
            {socials.map((s) => {
              const inner = (
                <>
                  <BrandIcon
                    d={s.icon}
                    color={socialColor(s.label, dark)}
                    className='flex-none'
                  />
                  {s.label}
                </>
              );
              return (
                <li key={s.label}>
                  {isExternal(s.href) ? (
                    <a
                      href={s.href}
                      target='_blank'
                      rel='noopener noreferrer'
                      className={PILL}>
                      {inner}
                    </a>
                  ) : (
                    <Link
                      href={s.href}
                      className={PILL}>
                      {inner}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
