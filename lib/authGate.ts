import { auth } from '@/auth';
import { isAllowedEmail } from './allowlist';

/**
 * Guard for routes that spend the owner's Claude credit.
 *
 * Returns `null` when the caller may proceed, otherwise a ready-to-return
 * Response: 401 when not signed in, 403 when signed in but not on the
 * allowlist. Clients use the status code to decide what to show.
 *
 * Local development with no AUTH_SECRET is treated as "auth not configured"
 * and passes through, so the app keeps working with zero setup. This can
 * never apply in production: Vercel sets NODE_ENV=production, and Auth.js
 * itself refuses to boot there without a real secret.
 */
export async function requireGrader(): Promise<Response | null> {
  const authConfigured = process.env.NODE_ENV === 'production' || !!process.env.AUTH_SECRET;
  if (!authConfigured) return null;

  const session = await auth();
  const email = session?.user?.email;
  if (!email) {
    return Response.json({ error: 'Sign in to use AI grading', code: 'SIGN_IN' }, { status: 401 });
  }
  if (!isAllowedEmail(email)) {
    return Response.json({ error: 'AI grading is limited to the owner', code: 'NOT_ALLOWED' }, { status: 403 });
  }
  return null;
}
