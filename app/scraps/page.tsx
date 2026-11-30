import type { Metadata } from 'next';
import Link from 'next/link';
import { profile } from '@/content/portfolio';
import { Aurora } from '@/components/backdrop';
import { ScrapsWall } from '@/components/scraps/scraps-wall';
import { SpectrumBar } from '@/components/spectrum-bar';

export const metadata: Metadata = {
  title: `Scraps — ${profile.name}`,
  description: `Photos, thoughts, quotes and things ${profile.name.split(' ')[0]} is reading.`,
};

export default function ScrapsPage() {
  return (
    <div className='relative min-h-screen overflow-x-clip'>
      <Aurora
        strength='26%'
        height={640}
      />
      <div className='relative mx-auto max-w-[1180px] px-6'>
        <ScrapsWall />

        <SpectrumBar className='mt-24' />
        <footer className='flex flex-wrap justify-between gap-x-6 gap-y-2 pt-5 pb-16 text-[12.5px] text-fg-subtle'>
          <p>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <Link
            href='/'
            className='text-fg-muted transition-colors duration-200 hover:text-fg'>
            ← Back to the portfolio
          </Link>
        </footer>
      </div>
    </div>
  );
}
