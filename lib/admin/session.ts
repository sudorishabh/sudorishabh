import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/*
  Single-user admin sessions. ADMIN_PASSWORD unlocks the panel; a successful
  sign-in sets an HttpOnly cookie holding an expiry and its HMAC, signed with
  ADMIN_SESSION_SECRET (or the password itself when no secret is set, so
  changing the password signs everyone out). Nothing is stored server-side.
*/

const COOKIE = 'pf_admin';
const MAX_AGE = 60 * 60 * 24 * 7;
export const LOGIN_PATH = '/admin/login';

const secret = () => process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || '';

const sign = (payload: string) => createHmac('sha256', secret()).update(payload).digest('base64url');

/** Compares digests so neither length nor content leaks through timing. */
function same(a: string, b: string): boolean {
  const da = createHash('sha256').update(a).digest();
  const db = createHash('sha256').update(b).digest();
  return timingSafeEqual(da, db);
}

export const adminConfigured = (): boolean => Boolean(process.env.ADMIN_PASSWORD);

export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && same(input, expected!);
}

export async function createSession(): Promise<void> {
  const exp = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/admin',
    maxAge: MAX_AGE,
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: '/admin' });
}

export async function isAdmin(): Promise<boolean> {
  // Read the cookie first: it marks every guarded route as per-request, so
  // a build without ADMIN_PASSWORD can never bake in a static redirect.
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value || !adminConfigured()) return false;
  const [exp, sig] = value.split('.');
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return same(sig, sign(exp));
}

/**
 * Guards every admin page and server action. Layouts alone are not enough:
 * actions can be called directly, so each one checks for itself.
 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect(LOGIN_PATH);
}

/** Only same-site admin paths are allowed as a post-login destination. */
export function safeNext(next: unknown): string {
  return typeof next === 'string' && next.startsWith('/admin') && !next.startsWith('//') && !next.startsWith(LOGIN_PATH) ? next : '/admin';
}
