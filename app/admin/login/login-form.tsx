'use client';

import { useActionState } from 'react';
import { BUTTON_PRIMARY, INPUT, LABEL } from '@/components/admin/ui';
import { login, type LoginState } from '../auth-actions';

export function LoginForm({ next, configured }: { next?: string; configured: boolean }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form
      action={action}
      className='flex flex-col gap-4'>
      <input
        type='hidden'
        name='next'
        value={next ?? ''}
      />
      <label className='flex flex-col gap-2'>
        <span className={LABEL}>Password</span>
        <input
          type='password'
          name='password'
          required
          autoFocus
          autoComplete='current-password'
          disabled={!configured || pending}
          className={INPUT}
        />
      </label>
      {(state.error || !configured) && (
        <p
          role='alert'
          className='text-[13px] text-[#e5484d]'>
          {state.error ?? 'Set ADMIN_PASSWORD in the environment to enable the admin panel.'}
        </p>
      )}
      <button
        type='submit'
        disabled={!configured || pending}
        className={BUTTON_PRIMARY}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
