import Link from 'next/link';
import { Aurora } from '@/components/backdrop';

export default function NotFound() {
  return (
    <div className='relative grid min-h-screen place-items-center overflow-x-clip px-5'>
      <Aurora
        hues={[1, 5]}
        strength='22%'
        height={600}
      />
      <main className='relative flex flex-col items-center gap-5 text-center'>
        <p className='font-mono text-[11px] leading-[1.4] font-medium tracking-[0.08em] text-fg-subtle uppercase'>404</p>
        <h1 className='text-[length:clamp(36px,6vw,56px)] leading-none font-medium tracking-[-0.04em]'>
          Nothing here<em className='font-serif font-normal tracking-[-0.02em] text-c1 italic'>.</em>
        </h1>
        <p className='max-w-[42ch] text-[16px] leading-[1.65] text-pretty text-fg-muted'>The page you’re after has moved or never existed.</p>
        <Link
          href='/'
          className='mt-2 inline-flex h-[38px] items-center rounded-full bg-accent px-[17px] text-[13.5px] font-medium text-on-accent transition-opacity duration-200 hover:text-on-accent hover:opacity-88'>
          Back to the portfolio
        </Link>
      </main>
    </div>
  );
}
