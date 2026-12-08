import Link from 'next/link';
import type { ReactNode } from 'react';
import { profile } from '@/content/portfolio';
import { ArrowLeft } from '@/components/icons';
import { Aurora } from '@/components/backdrop';
import { SpectrumBar } from '@/components/spectrum-bar';
import { ThemeToggle } from '@/components/theme-toggle';

/** Header, tinted backdrop and footer shared by the notes index and the reader. */
export function WritingShell({ children }: { children: ReactNode }) {
  return (
    <div className='relative min-h-screen overflow-x-clip'>
      <Aurora
        hues={[5, 4]}
        strength='24%'
        height={600}
      />

      <div className='relative mx-auto max-w-[808px] px-5'>
        <header className='flex h-[72px] items-center justify-between gap-4'>
          <Link
            href='/'
            className='inline-flex items-center gap-2 text-[13.5px] font-medium text-fg-muted transition-colors duration-200 hover:text-fg'>
            <ArrowLeft />
            {profile.name}
          </Link>
          <ThemeToggle />
        </header>

        <main>{children}</main>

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
