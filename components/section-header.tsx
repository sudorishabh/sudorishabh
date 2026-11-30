import type { ReactNode } from 'react';
import { segs } from '@/lib/utils';

export const MONO_LABEL = 'font-mono text-[11px] leading-[1.4] font-medium';

/** Numbered pill, a heading that decodes on scroll, and a rule fading out of the section colour. */
export function SectionHeader({ n, tone, id, title, children }: { n: string; tone: number; id: string; title: string; children?: ReactNode }) {
  return (
    <div
      data-reveal=''
      className='flex items-center gap-3.5'>
      <span
        aria-hidden='true'
        className='inline-grid h-[22px] flex-none place-items-center rounded-full px-2 font-mono text-[11px] leading-none font-medium'
        style={{ background: `var(--c${tone}-soft)`, color: `var(--c${tone})` }}>
        {n}
      </span>
      <h2
        id={id}
        data-decode=''
        className='flex-none text-[length:clamp(22px,3vw,26px)] leading-[1.2] font-medium tracking-[-0.03em] whitespace-nowrap text-fg'>
        {title}
      </h2>
      <span
        aria-hidden='true'
        className='h-px min-w-3 flex-1'
        style={{ background: `linear-gradient(90deg,color-mix(in oklch,var(--c${tone}) 55%,transparent),var(--line) 45%)` }}
      />
      {children}
    </div>
  );
}

/** Copy with numbers wrapped in count-up spans. */
export function Segs({ text }: { text: string }) {
  return (
    <>
      {segs(text).map((s, i) =>
        s.num ? (
          <span
            key={i}
            data-count=''
            className='text-fg tabular-nums'>
            {s.t}
          </span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  );
}
