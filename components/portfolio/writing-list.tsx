import Link from 'next/link';
import { latestNotes, noteHref, WRITING_URL } from '@/content/notes';
import { sectionNumber } from '@/content/sections';
import { fmtDate } from '@/lib/utils';
import { MONO_LABEL, SectionHeader } from '@/components/section-header';

/** The four newest notes, linking through to the reader. */
export function WritingList() {
  return (
    <section
      id='writing'
      aria-labelledby='writing-title'
      className='scroll-mt-6 pt-24'>
      <div className='flex flex-col gap-5'>
        <SectionHeader
          n={sectionNumber('writing')}
          tone={5}
          id='writing-title'
          title='Writing'>
          <Link
            href={WRITING_URL}
            className={`inline-flex flex-none items-center gap-1 ${MONO_LABEL} text-fg-muted transition-colors duration-200 hover:text-fg`}>
            All notes →
          </Link>
        </SectionHeader>
        <ol
          data-reveal=''
          className='flex flex-col border-b border-line'>
          {latestNotes(4).map((n) => (
            <li
              key={n.slug}
              className='border-t border-line'>
              <Link
                href={noteHref(n)}
                className='-mx-3 grid grid-cols-[56px_minmax(0,1fr)_auto] items-baseline gap-x-[18px] gap-y-1 rounded-xl px-3 py-4 transition-colors duration-200 hover:bg-c5/8'>
                <span className='font-mono text-[11.5px] leading-[1.6] font-medium whitespace-nowrap text-fg-subtle'>{fmtDate(n.date, true)}</span>
                <span className='flex min-w-0 flex-col gap-[3px]'>
                  <span className='text-[16px] leading-[1.4] font-medium tracking-[-0.015em] text-pretty text-fg'>{n.title}</span>
                  <span className='text-[14px] leading-[1.6] text-pretty text-fg-muted'>{n.excerpt}</span>
                </span>
                <span className='font-mono text-[11.5px] leading-[1.6] font-medium whitespace-nowrap text-fg-subtle'>{n.read} min</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
