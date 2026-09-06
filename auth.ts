import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import { isAllowedEmail } from '@/lib/allowlist';

/**
 * Google sign-in via Auth.js v5.
 *
 * Anyone may sign in; what they may *do* is decided per route by
 * `requireGrader` (see lib/authGate.ts). The allowlist verdict is attached
 * to the session so client UI can explain "signed in, but grading is
 * owner-only" instead of showing a generic access-denied page.
 *
 * In development with no AUTH_SECRET configured, a fixed secret keeps the
 * session endpoint healthy so the app runs with zero setup; production
 * requires a real AUTH_SECRET (Auth.js refuses to start without one).
 */
const isProd = process.env.NODE_ENV === 'production';

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  secret: process.env.AUTH_SECRET ?? (isProd ? undefined : 'dev-only-insecure-secret'),
  session: { strategy: 'jwt' },
  callbacks: {
    session({ session, token }) {
      session.user.canGrade = isAllowedEmail(session.user?.email);
      // `token.sub` is the Google account id: stable across devices and across
      // sign-ins, which is exactly what cross-device sync needs to key on.
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
