'use client';
import Link from 'next/link';
import { signIn } from 'next-auth/react';

export type AuthIssue = 'SIGN_IN' | 'NOT_ALLOWED';

/**
 * Shown when the server refused to grade.
 *
 * Grading is the owner's alone, so it says that before offering the sign-in
 * button: signing in with any other account only leads to a second refusal.
 * Everyone gets the saved samples instead.
 */
export function GraderGate({ issue, stillFree }: { issue: AuthIssue; stillFree: string }) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-5 text-center">
      <p className="text-[13px] font-jp text-ink">AI採点はオーナー専用です</p>
      <p className="text-[12px] font-jp text-ink-soft mt-1">{stillFree}はそのまま使えます。</p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <Link
          href="/samples"
          className="text-[12px] font-ui font-semibold text-surface bg-ink rounded-lg px-4 py-2 hover:bg-ink-soft transition-colors"
        >
          採点サンプルを見る
        </Link>
        {issue === 'SIGN_IN' && (
          <button
            onClick={() => signIn('google')}
            className="text-[12px] font-ui text-ink-soft border border-border rounded-lg px-4 py-2 hover:border-border-strong transition-colors"
          >
            オーナーとしてログイン
          </button>
        )}
      </div>
    </div>
  );
}
