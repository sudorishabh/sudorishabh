'use server';

import { redirect } from 'next/navigation';
import { adminConfigured, checkPassword, createSession, destroySession, LOGIN_PATH, safeNext } from '@/lib/admin/session';

export interface LoginState {
  error?: string;
}

export async function login(_prev: LoginState, form: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: 'Set ADMIN_PASSWORD in the environment to enable the admin panel.' };
  if (!checkPassword(String(form.get('password') ?? ''))) {
    // A fixed pause makes guessing slow without any server-side state.
    await new Promise((r) => setTimeout(r, 800));
    return { error: 'That password is not right.' };
  }
  await createSession();
  redirect(safeNext(form.get('next')));
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect(LOGIN_PATH);
}
