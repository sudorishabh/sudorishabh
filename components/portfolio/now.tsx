import { now } from '@/content/portfolio';
import { fmtDate } from '@/lib/utils';
import { MONO_LABEL } from '@/components/section-header';

/** What I'm doing right now. Renders nothing until `now` is filled in. */
export function NowSection() {
  if (!now) return null;
  return (
    <section
      id='now'
      aria-labelledby='now-title'
      className='scroll-mt-6 pt-[72px]'>
      <div
        data-reveal=''
        className='rounded-2xl border border-line bg-surface/72 px-5 pt-4 pb-1.5'>
        <div className='flex items-center justify-between gap-3 pb-3'>
          <h2
            id='now-title'
            className={`flex items-center gap-[9px] ${MONO_LABEL} tracking-[0.08em] text-fg uppercase`}>
            <span
              aria-hidden='true'
              className='size-1.5 flex-none animate-pulse-ring rounded-full bg-accent'
            />
            Now
          </h2>
          <p className={`${MONO_LABEL} text-fg-subtle`}>Updated {fmtDate(now.updated)}</p>
        </div>
        <dl className='flex flex-col'>
          {now.items.map((item, i) => (
            <div
              key={item.label}
              className='grid grid-cols-[92px_minmax(0,1fr)] gap-x-4 gap-y-0.5 border-t border-line py-[11px]'>
              <dt
                className='font-mono text-[12px] leading-[1.75] font-medium'
                style={{ color: `var(--c${(i % 5) + 1})` }}>
                {item.label}
              </dt>
              <dd className='text-[14.5px] leading-[1.6] text-pretty text-fg-muted'>{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
