import Link from 'next/link';
import { AdminNav, type NavItem } from '@/components/admin/nav';
import { Icon } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';
import { ICONS } from '@/content/icons';
import { profile } from '@/content/portfolio';
import { DOCS } from '@/lib/admin/docs';
import { requireAdmin } from '@/lib/admin/session';
import { storageInfo } from '@/lib/admin/store';
import { logout } from '../auth-actions';

const NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: 'M3 12 12 4l9 8M5 10v10h14V10' },
  ...DOCS.map((d) => ({ href: `/admin/${d.id}`, label: d.label, icon: d.icon })),
  { href: '/admin/media', label: 'Media', icon: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01' },
];

const MODE_DOT = { github: 'bg-c3', local: 'bg-c2', none: 'bg-[#e5484d]' } as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const storage = storageInfo();
  return (
    <div className='mx-auto flex min-h-dvh max-w-[1240px] flex-col md:flex-row'>
      <aside className='flex flex-col gap-4 border-line px-4 pt-5 pb-3 md:sticky md:top-0 md:h-dvh md:w-[232px] md:flex-none md:border-r md:py-6'>
        <div className='flex items-center justify-between gap-2 px-2'>
          <Link
            href='/admin'
            className='flex flex-col leading-tight'>
            <span className='text-[15px] font-medium tracking-[-0.02em] text-fg'>Admin</span>
            <span className='font-mono text-[11px] text-fg-subtle'>{profile.site}</span>
          </Link>
          <ThemeToggle className='md:hidden' />
        </div>
        <AdminNav items={NAV} />
        <div className='mt-auto hidden flex-col gap-3 px-2 md:flex'>
          <p className='flex items-center gap-2 font-mono text-[11px] text-fg-subtle'>
            <span className={`size-[7px] rounded-full ${MODE_DOT[storage.mode]}`} />
            <span className='truncate'>{storage.mode === 'github' ? storage.target : storage.mode === 'local' ? 'Saving to local files' : 'Read-only'}</span>
          </p>
          <div className='flex items-center gap-2'>
            <Link
              href='/'
              target='_blank'
              className='flex h-[34px] flex-1 items-center justify-center gap-1.5 rounded-full border border-line-strong text-[12.5px] text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg'>
              View site
              <Icon
                d={ICONS.external}
                size={12}
              />
            </Link>
            <ThemeToggle />
          </div>
          <form action={logout}>
            <button
              type='submit'
              className='h-[34px] w-full rounded-full text-[12.5px] text-fg-subtle transition-colors hover:bg-surface-2 hover:text-fg'>
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className='min-w-0 flex-1 px-5 pt-4 pb-24 md:px-10 md:pt-10'>{children}</div>
    </div>
  );
}
