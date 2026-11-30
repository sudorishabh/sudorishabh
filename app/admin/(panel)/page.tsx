import Link from 'next/link';
import { BUTTON_GHOST, CARD, LABEL } from '@/components/admin/ui';
import { Icon } from '@/components/icons';
import { ICONS } from '@/content/icons';
import { loadDoc } from '@/lib/admin/content';
import { DOCS } from '@/lib/admin/docs';
import { docSummary } from '@/lib/admin/schema';
import { requireAdmin } from '@/lib/admin/session';
import { recentChanges, storageInfo } from '@/lib/admin/store';
import { logout } from '../auth-actions';

const STORAGE_COPY = {
  github: 'Saves are committed to the repository. The site redeploys on push, so changes go live in about a minute.',
  local: 'Saves write straight to the files in this checkout. Commit and push them yourself to publish.',
  none: 'Read-only: showing the content bundled with this deploy. Set GITHUB_CONTENT_TOKEN and GITHUB_CONTENT_REPO to enable saving.',
} as const;

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function relative(iso: string) {
  const mins = Math.round((new Date(iso).getTime() - Date.now()) / 60_000);
  if (Math.abs(mins) < 60) return ago.format(mins, 'minute');
  if (Math.abs(mins) < 60 * 24) return ago.format(Math.round(mins / 60), 'hour');
  return ago.format(Math.round(mins / 1440), 'day');
}

export default async function Dashboard() {
  await requireAdmin();
  const storage = storageInfo();
  const [docs, changes] = await Promise.all([Promise.all(DOCS.map(async (d) => ({ def: d, loaded: await loadDoc(d) }))), recentChanges()]);

  return (
    <main className='flex flex-col gap-8'>
      <header className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <h1 className='text-[26px] font-medium tracking-[-0.03em]'>Dashboard</h1>
          <p className='mt-1 text-fg-muted'>Everything on the site, in one place.</p>
        </div>
        <form
          action={logout}
          className='md:hidden'>
          <button
            type='submit'
            className={BUTTON_GHOST}>
            Sign out
          </button>
        </form>
      </header>

      <section className={`${CARD} flex flex-col gap-2 p-5`}>
        <h2 className={LABEL}>Storage</h2>
        <p className='flex flex-wrap items-center gap-x-2 text-[15px] font-medium'>
          {storage.mode === 'github' ? 'GitHub' : storage.mode === 'local' ? 'Local files' : 'Not configured'}
          {storage.url && (
            <a
              href={storage.url}
              target='_blank'
              rel='noreferrer'
              className='inline-flex items-center gap-1 font-mono text-[12px] font-normal text-fg-subtle hover:text-fg'>
              {storage.target}
              <Icon
                d={ICONS.external}
                size={11}
              />
            </a>
          )}
        </p>
        <p className='text-[13.5px] text-fg-muted'>{STORAGE_COPY[storage.mode]}</p>
      </section>

      <section className='flex flex-col gap-3'>
        <h2 className={LABEL}>Content</h2>
        <ul className='grid gap-3 sm:grid-cols-2 xl:grid-cols-3'>
          {docs.map(({ def, loaded }) => (
            <li key={def.id}>
              <Link
                href={`/admin/${def.id}`}
                className={`${CARD} group flex h-full flex-col gap-2 p-4 transition-colors hover:border-line-strong hover:bg-surface-2`}>
                <span className='flex items-center justify-between gap-2'>
                  <span className='flex items-center gap-2 font-medium text-fg'>
                    <Icon
                      d={def.icon}
                      size={15}
                      strokeWidth={1.8}
                      className='text-fg-subtle group-hover:text-accent'
                    />
                    {def.label}
                  </span>
                  <span className={`font-mono text-[11px] ${loaded.error ? 'text-[#e5484d]' : 'text-fg-subtle'}`}>
                    {loaded.error ? 'Error' : docSummary(def, loaded.data)}
                  </span>
                </span>
                <span className='text-[13px] leading-[1.5] text-fg-muted'>{def.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {changes.length > 0 && (
        <section className='flex flex-col gap-3'>
          <h2 className={LABEL}>Recent changes</h2>
          <ul className={`${CARD} divide-y divide-line`}>
            {changes.map((c) => (
              <li key={c.url}>
                <a
                  href={c.url}
                  target='_blank'
                  rel='noreferrer'
                  className='flex items-center justify-between gap-4 px-4 py-3 text-[13.5px] hover:bg-surface-2'>
                  <span className='truncate text-fg'>{c.message}</span>
                  <span className='flex-none font-mono text-[11px] text-fg-subtle'>
                    {c.author} · {relative(c.date)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
