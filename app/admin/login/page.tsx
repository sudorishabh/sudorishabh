import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CARD } from '@/components/admin/ui';
import { profile } from '@/content/portfolio';
import { adminConfigured, isAdmin, safeNext } from '@/lib/admin/session';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await isAdmin()) redirect(safeNext(next));
  return (
    <main className='grid min-h-dvh place-items-center px-5'>
      <div className={`${CARD} w-full max-w-[360px] p-7`}>
        <p className='font-mono text-[12px] text-fg-subtle'>{profile.site}</p>
        <h1 className='mt-1 mb-6 text-[22px] font-medium tracking-[-0.03em]'>Admin</h1>
        <LoginForm
          next={next}
          configured={adminConfigured()}
        />
      </div>
    </main>
  );
}
