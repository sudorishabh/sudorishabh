import type { ReactNode } from 'react';
import type { Project, TermLines } from '@/content/portfolio';
import { reducedMotion } from '@/lib/utils';

/*
  The illustrated first slide for projects without a screenshot: a browser,
  terminal, chat or phone sketched on a 480×300 canvas and scaled to the frame.
  Deliberately content-free — skeleton bars rather than invented numbers —
  so it reads as a placeholder until a real `image` replaces it.
*/

const BAR_LINE = 'rounded-[3px] bg-line-strong';
const STAT = 'flex flex-col gap-1.5 rounded-[7px] border border-line px-[9px] py-[7px]';

interface PreviewProps {
  p: Project;
  i: number;
  tint: string;
  tintSoft: string;
  mix: (a: number) => string;
}

function Browser({ p, children }: { p: Project; children: ReactNode }) {
  return (
    <div
      aria-hidden='true'
      className='absolute top-[9%] right-[8%] -bottom-0.5 left-[8%] overflow-hidden rounded-t-[10px] border border-b-0 border-line-strong bg-bg shadow-[var(--shadow)]'>
      <div className='flex h-6 items-center gap-[5px] border-b border-line px-2.5'>
        <span className='size-1.5 rounded-full bg-[#FF5F57]' />
        <span className='size-1.5 rounded-full bg-[#FEBC2E]' />
        <span className='size-1.5 rounded-full bg-[#28C840]' />
        <span className='mx-auto rounded-[5px] bg-surface px-2.5 py-0.5 font-mono text-[9px] leading-[1.2] font-medium text-fg-subtle'>{p.domain}</span>
        <span className='w-7' />
      </div>
      <div className='relative h-[calc(100%-24px)]'>{children}</div>
    </div>
  );
}

function Editor({ p, tint, tintSoft }: PreviewProps) {
  return (
    <div className='flex h-full'>
      <div className='flex w-[28%] flex-col gap-[9px] border-r border-line px-2.5 py-3.5'>
        <span className='h-[5px] w-1/2 rounded-[3px] bg-line-strong' />
        <span
          className='-mx-1 flex h-[18px] items-center rounded-[5px] px-[7px]'
          style={{ background: tintSoft }}>
          <span
            className='h-1 w-[64%] rounded-[3px]'
            style={{ background: tint }}
          />
        </span>
        <span className='h-1 w-[72%] rounded-[3px] bg-line' />
        <span className='h-1 w-[58%] rounded-[3px] bg-line' />
        <span className='h-1 w-[66%] rounded-[3px] bg-line' />
      </div>
      <div className='relative flex flex-1 flex-col gap-[9px] px-5 py-[18px]'>
        <span className='mb-1 text-[12px] font-medium tracking-[-0.02em] text-fg'>{p.title}</span>
        <span className={`h-[5px] w-[94%] ${BAR_LINE}`} />
        <span className={`h-[5px] w-[86%] ${BAR_LINE}`} />
        <span
          data-live='type'
          className={`relative h-[5px] w-[70%] ${BAR_LINE}`}>
          <span
            data-live='blink'
            className='absolute -top-1 -right-0.5 h-[13px] w-0.5 rounded-[1px]'
            style={{ background: tint }}
          />
        </span>
        <span className={`h-[5px] w-[97%] ${BAR_LINE}`} />
        <span className={`h-[5px] w-[52%] ${BAR_LINE}`} />
        <span className={`mt-2 h-[5px] w-[80%] ${BAR_LINE}`} />
        <span className={`h-[5px] w-[74%] ${BAR_LINE}`} />
      </div>
    </div>
  );
}

function Dashboard({ i, tint, tintSoft, mix }: PreviewProps) {
  const bars = Array.from({ length: 28 }, (_, k) => {
    const v = 0.3 + 0.55 * Math.abs(Math.sin(k * 1.7 + i)) * (0.6 + 0.4 * Math.cos(k * 0.45));
    return { h: Math.round(v * 100) + '%', c: k === 27 ? tint : mix(Math.round((0.25 + v * 0.45) * 100)) };
  });
  return (
    <div className='flex h-full flex-col gap-2 p-3'>
      <div className='grid grid-cols-3 gap-2'>
        {[62, 48, 34].map((w, k) => (
          <div
            key={w}
            className={STAT}>
            <span className='h-1 w-[46%] rounded-[3px] bg-line' />
            <span
              className='h-[7px] rounded-[3px]'
              style={{ width: w + '%', background: k === 2 ? tint : 'var(--line-strong)' }}
            />
          </div>
        ))}
      </div>
      <div className='relative flex-1 overflow-hidden rounded-[7px] border border-line'>
        <svg
          data-live='draw'
          viewBox='0 0 300 100'
          preserveAspectRatio='none'
          className='absolute inset-0 size-full'>
          <path
            d='M0 72 C 18 64 30 74 48 60 S 78 42 98 50 S 128 30 150 38 S 182 64 200 52 S 232 18 252 26 S 282 36 300 18 L 300 100 L 0 100 Z'
            fill={tintSoft}
          />
          <path
            d='M0 72 C 18 64 30 74 48 60 S 78 42 98 50 S 128 30 150 38 S 182 64 200 52 S 232 18 252 26 S 282 36 300 18'
            fill='none'
            stroke={tint}
            strokeWidth='1.5'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
      </div>
      <div className='flex h-[14%] items-end gap-0.5'>
        {bars.map((b, k) => (
          <span
            key={k}
            data-live='bar'
            className='flex-1 origin-bottom rounded-[2px]'
            style={{ height: b.h, background: b.c }}
          />
        ))}
      </div>
    </div>
  );
}

const termLines = (p: Project): Required<TermLines> => ({
  cwd: `~/${p.id}`,
  command: 'pnpm install',
  output: '↳ resolving dependencies',
  result: 'build complete',
  resultValue: '',
  command2: 'pnpm start',
  status: 'ready on',
  statusValue: p.domain,
  ...p.term,
});

function Terminal({ p, tint }: PreviewProps) {
  const t = termLines(p);
  const prompt = (
    <>
      <span style={{ color: tint }}>{t.cwd}</span> <span className='text-fg-subtle'>$</span>{' '}
    </>
  );
  return (
    <div className='flex h-full flex-col items-start overflow-hidden px-4 py-3.5 font-mono text-[10.5px] leading-[1.8] font-normal whitespace-nowrap text-fg-muted'>
      <span
        data-live='line'
        data-i='0'>
        {prompt}
        <span
          data-live='cmd'
          data-i='0'
          data-n={Math.max(t.command.length, 1)}
          className='inline-block text-fg'>
          {t.command}
        </span>
      </span>
      <span
        data-live='line'
        data-i='1'
        className='pl-3 text-fg-subtle'>
        {t.output}
      </span>
      <span
        data-live='line'
        data-i='2'>
        <span style={{ color: tint }}>✓</span> {t.result} <span className='text-fg'>{t.resultValue}</span>
      </span>
      <span
        data-live='line'
        data-i='3'
        className='mt-2.5'>
        {prompt}
        <span
          data-live='cmd'
          data-i='3'
          data-n={Math.max(t.command2.length, 1)}
          className='inline-block text-fg'>
          {t.command2}
        </span>
      </span>
      <span
        data-live='line'
        data-i='4'>
        <span style={{ color: tint }}>▸</span> {t.status} <span className='text-fg'>{t.statusValue}</span>
      </span>
      <span
        data-live='line'
        data-i='5'>
        {prompt}
        <span
          data-live='blink'
          className='inline-block h-[11px] w-1.5 bg-fg align-[-2px]'
        />
      </span>
    </div>
  );
}

/** An assistant thread: a question, two tool calls, a cited answer and the composer. */
function Chat({ tint, tintSoft }: PreviewProps) {
  const chip = 'inline-flex items-center gap-1.5 self-start rounded-[5px] border border-line px-[7px] py-[5px] font-mono text-[8px] leading-none';
  return (
    <div className='flex h-full flex-col gap-[7px] px-3.5 py-3'>
      <span
        data-live='line'
        data-i='0'
        className='flex w-[46%] flex-col gap-[5px] self-end rounded-[9px_9px_2px_9px] bg-surface-2 px-[9px] py-2'>
        <span className={`h-1 w-full ${BAR_LINE}`} />
        <span className={`h-1 w-[62%] ${BAR_LINE}`} />
      </span>
      {[46, 34].map((w, k) => (
        <span
          key={w}
          data-live='line'
          data-i={k + 1}
          className={chip}>
          <span style={{ color: tint }}>→</span>
          <span
            className='h-1 rounded-[3px] bg-line-strong'
            style={{ width: w * 1.6 }}
          />
          <span className='h-1 w-3 rounded-[3px] bg-line' />
        </span>
      ))}
      <div
        data-live='line'
        data-i='3'
        className='flex w-[78%] flex-col gap-[6px] rounded-[9px_9px_9px_2px] px-2.5 py-2.5'
        style={{ background: tintSoft }}>
        <span className={`h-1 w-[96%] ${BAR_LINE}`} />
        <span className={`h-1 w-[88%] ${BAR_LINE}`} />
        <span className={`h-1 w-[54%] ${BAR_LINE}`} />
        <span className='mt-0.5 flex gap-1'>
          {[22, 30].map((w) => (
            <span
              key={w}
              className='flex h-[11px] items-center rounded bg-bg px-[5px]'>
              <span
                className='h-[3px] rounded-[2px] bg-line-strong'
                style={{ width: w }}
              />
            </span>
          ))}
        </span>
      </div>
      <span
        data-live='line'
        data-i='4'
        className='flex items-center gap-2'>
        <span
          className='h-[3px] w-6 rounded-[2px]'
          style={{ background: tint }}
        />
        <span className='h-[3px] w-4 rounded-[2px] bg-line' />
        <span className='h-[3px] w-7 rounded-[2px] bg-line' />
      </span>
      <div className='mt-auto flex h-6 flex-none items-center gap-1.5 rounded-[7px] border border-line px-2'>
        <span
          data-live='blink'
          className='h-2.5 w-[1.5px]'
          style={{ background: tint }}
        />
        <span className='h-1 w-[30%] rounded-[3px] bg-line' />
      </div>
    </div>
  );
}

function Mobile({ p, tintSoft, tint }: PreviewProps) {
  return (
    <div
      aria-hidden='true'
      className='absolute top-[10%] left-1/2 aspect-[9/18.5] w-[26%] -translate-x-1/2 rounded-[22px] border border-line-strong bg-bg p-1.5 shadow-[var(--shadow)]'>
      <div className='flex h-full flex-col gap-2 overflow-hidden rounded-[17px] bg-surface px-[11px] py-2.5'>
        <span className='mb-0.5 h-1 w-[34%] self-center rounded-full bg-line-strong' />
        <span className='text-[11px] leading-none font-medium tracking-[-0.02em] text-fg'>{p.title}</span>
        <span
          className='flex h-6 items-center rounded-lg px-2'
          style={{ background: tintSoft }}>
          <span
            className='h-1 w-[58%] rounded-[3px]'
            style={{ background: tint }}
          />
        </span>
        {[62, 48, 70].map((w, k) => (
          <span
            key={w}
            data-live='row'
            data-i={k}
            className='flex items-center gap-1.5'>
            <span className='size-[13px] flex-none rounded-full bg-surface-2' />
            <span
              className='h-1 rounded-[3px] bg-line-strong'
              style={{ width: w + '%' }}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

export function ProjectPreview(props: PreviewProps) {
  const { p } = props;
  if (p.layout === 'mobile') return <Mobile {...props} />;
  return (
    <Browser p={p}>
      {p.layout === 'editor' && <Editor {...props} />}
      {p.layout === 'dashboard' && <Dashboard {...props} />}
      {p.layout === 'terminal' && <Terminal {...props} />}
      {p.layout === 'chat' && <Chat {...props} />}
    </Browser>
  );
}

/** Looping micro-animations inside the illustration ([data-live]); paused while off-screen. */
export function setupLive(frame: HTMLElement): (() => void) | undefined {
  if (reducedMotion() || !frame.animate || !('IntersectionObserver' in window)) return;
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  const hide = 'inset(0 100% 0 0)';
  const show = 'inset(0 0% 0 0)';
  /** Terminal timings per line: [appears, command finishes typing]. */
  const T = [
    [0.03, 0.16],
    [0.21, 0.21],
    [0.29, 0.29],
    [0.4, 0.53],
    [0.59, 0.59],
    [0.66, 0.66],
  ];
  const anims: Animation[] = [];
  const A = (el: Element, kf: Keyframe[], opt: KeyframeAnimationOptions & { duration: number }) => {
    const a = el.animate(kf, { iterations: Infinity, ...opt });
    a.pause();
    a.currentTime = opt.duration * 0.86;
    anims.push(a);
  };
  frame.querySelectorAll<HTMLElement>('[data-live]').forEach((el) => {
    const k = el.dataset.live;
    const i = Number(el.dataset.i || 0);
    const t = T[i] || T[0];
    if (k === 'type')
      A(
        el,
        [
          { width: '24%' },
          { width: '24%', offset: 0.1, easing: 'steps(14, end)' },
          { width: '70%', offset: 0.55 },
          { width: '70%', offset: 0.9, easing: 'steps(5, end)' },
          { width: '24%' },
        ],
        { duration: 6200 },
      );
    else if (k === 'blink')
      A(el, [{ opacity: 1, easing: 'steps(1, end)' }, { opacity: 0, offset: 0.5, easing: 'steps(1, end)' }, { opacity: 1 }], { duration: 1050 });
    else if (k === 'draw')
      A(
        el,
        [
          { clipPath: hide, opacity: 1, easing: 'cubic-bezier(.3,.5,.2,1)' },
          { clipPath: show, opacity: 1, offset: 0.42 },
          { clipPath: show, opacity: 1, offset: 0.9 },
          { clipPath: show, opacity: 0 },
        ],
        { duration: 6800 },
      );
    else if (k === 'bar')
      A(el, [{ transform: 'scaleY(1)' }, { transform: `scaleY(${rnd(0.35, 1.2).toFixed(2)})` }], {
        duration: rnd(700, 1500),
        direction: 'alternate',
        easing: 'ease-in-out',
        delay: -rnd(0, 1400),
      });
    else if (k === 'line')
      A(el, [{ opacity: 0 }, { opacity: 0, offset: t[0] }, { opacity: 1, offset: t[0] + 0.006 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], {
        duration: 9000,
      });
    else if (k === 'cmd')
      A(
        el,
        [{ clipPath: hide }, { clipPath: hide, offset: t[0] + 0.012, easing: `steps(${el.dataset.n || 12}, end)` }, { clipPath: show, offset: t[1] }, { clipPath: show }],
        { duration: 9000 },
      );
    else if (k === 'row') {
      const s = 0.06 + i * 0.09;
      A(
        el,
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 0, transform: 'translateY(8px)', offset: s, easing: 'cubic-bezier(.2,.8,.2,1)' },
          { opacity: 1, transform: 'none', offset: s + 0.1 },
          { opacity: 1, transform: 'none', offset: 0.92 },
          { opacity: 0, transform: 'none' },
        ],
        { duration: 7200 },
      );
    }
  });
  const io = new IntersectionObserver((es) => es.forEach((en) => anims.forEach((a) => (en.isIntersecting ? a.play() : a.pause()))), {
    threshold: 0.1,
  });
  io.observe(frame);
  return () => {
    io.disconnect();
    anims.forEach((a) => a.cancel());
  };
}
