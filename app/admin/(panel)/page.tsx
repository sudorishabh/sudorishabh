import { BUTTON_GHOST } from '@/components/admin/ui';
import { requireAdmin } from '@/lib/admin/session';
import { logout } from '../auth-actions';

export default async function AdminHome() {
  await requireAdmin();
  return (
    <main className='mx-auto max-w-3xl px-6 py-16'>
      <h1 className='text-[22px] font-medium tracking-[-0.03em]'>Signed in</h1>
      <form
        action={logout}
        className='mt-6'>
        <button
          type='submit'
          className={BUTTON_GHOST}>
          Sign out
        </button>
      </form>
    </main>
  );
}
