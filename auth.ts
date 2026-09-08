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
    session({ session }) {
      const email = session.user?.email?.trim().toLowerCase() ?? null;
      session.user.canGrade = isAllowedEmail(session.user?.email);

      // Sync is keyed on the email, not on `token.sub`.
      //
      // Without a database adapter Auth.js assigns `user.id` — and so
      // `token.sub` — a fresh `crypto.randomUUID()` on every sign-in, on
      // purpose: that id is meant to belong to the app's own user table rather
      // than to the provider. With no such table, keying on it gives every
      // device its own identity, and two devices signed into the same account
      // sync happily against two separate rows.
      //
      // The email is the identity this app already works in: it is what
      // ALLOWED_EMAILS matches, it is the same on every device, and it needs no
      // re-sign-in to take effect on sessions that already exist.
      session.user.syncKey = email;
      return session;
    },
  },
});
