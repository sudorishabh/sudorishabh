import type { Metadata } from 'next';

/* Everything under /admin depends on the session cookie and live content. */
export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className='min-h-dvh bg-bg text-fg'>{children}</div>;
}
