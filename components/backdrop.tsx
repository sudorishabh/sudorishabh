import { site } from '@/lib/config';

const AURORA_MASK = 'linear-gradient(#000 35%,transparent)';

/**
 * Soft colour behind the top of a page. `hues` picks palette colours (1–5)
 * and `strength` their mix, so each page can carry its own tint.
 */
export function Aurora({ hues = [1, 3, 5], strength = 'var(--aur)', height = 780 }: { hues?: number[]; strength?: string; height?: number }) {
  const spots = ['26% 58%', '50% 36%', '76% 60%'];
  const background = hues
    .map((h, i) => `radial-gradient(closest-side at ${spots[i % spots.length]},color-mix(in oklch,var(--c${h}) ${strength},transparent),transparent)`)
    .join(',');
  return (
    <div
      aria-hidden='true'
      className='pointer-events-none absolute inset-x-0 top-0 overflow-hidden'
      style={{ height, WebkitMaskImage: AURORA_MASK, maskImage: AURORA_MASK }}>
      <div
        className='absolute top-[-280px] left-1/2 -ml-[600px] h-[660px] w-[1200px] blur-[36px]'
        style={{ background }}
      />
    </div>
  );
}

function Grid() {
  const mask = 'radial-gradient(70% 100% at 50% 0%,#000,transparent)';
  return (
    <>
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 top-0 h-[720px]'
        style={{
          backgroundImage: 'radial-gradient(circle,var(--dot) 1px,transparent 1.5px)',
          backgroundSize: '22px 22px',
          WebkitMaskImage: mask,
          maskImage: mask,
        }}
      />
      <div
        aria-hidden='true'
        className='pointer-events-none absolute inset-x-0 top-0 h-[560px]'
        style={{ background: 'radial-gradient(520px 300px at 50% -60px,var(--glow),transparent 70%)' }}
      />
    </>
  );
}

/** The portfolio hero background chosen in lib/config.ts. */
export function Backdrop() {
  if (site.background === 'aurora') return <Aurora />;
  if (site.background === 'grid') return <Grid />;
  return null;
}
