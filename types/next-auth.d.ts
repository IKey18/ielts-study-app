import type { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: DefaultSession['user'] & {
      /** True when this account is on ALLOWED_EMAILS and may use AI grading. */
      canGrade: boolean;
      /** The key cross-device sync stores data under; null if there is no email. */
      syncKey: string | null;
    };
  }
}
