'use client';
import { useSession, signIn, signOut } from 'next-auth/react';
import { Card, SectionLabel } from '@/components/ui';

/**
 * Sign-in state for the Settings page.
 * Shows who is signed in and whether that account may use AI grading.
 */
export function AuthStatus() {
  const { data: session, status } = useSession();

  return (
    <Card className="p-5">
      <SectionLabel>アカウント</SectionLabel>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          {status === 'loading' && (
            <p className="text-[13px] font-ui text-ink-faint">確認中…</p>
          )}
          {status === 'unauthenticated' && (
            <>
              <p className="text-[13px] font-ui font-medium text-ink">ログインしていません</p>
              <p className="text-[11px] font-jp text-ink-faint mt-0.5">
                AI採点（Writing / Speaking）を使うには Google ログインが必要です。
              </p>
            </>
          )}
          {status === 'authenticated' && session?.user && (
            <>
              <p className="text-[13px] font-ui font-medium text-ink truncate">
                {session.user.name ?? session.user.email}
              </p>
              <p className="text-[11px] font-ui text-ink-faint truncate">{session.user.email}</p>
              <p className={`text-[11px] font-jp mt-1 ${session.user.canGrade ? 'text-success' : 'text-ink-faint'}`}>
                {session.user.canGrade
                  ? '✓ AI採点を利用できます'
                  : 'AI採点はオーナー限定です（練習機能はすべて利用できます）'}
              </p>
            </>
          )}
        </div>
        <div className="shrink-0">
          {status === 'unauthenticated' && (
            <button
              onClick={() => signIn('google')}
              className="text-[12px] font-ui font-semibold text-surface bg-ink rounded-lg px-3 py-1.5 hover:bg-ink-soft transition-colors"
            >
              Googleでログイン
            </button>
          )}
          {status === 'authenticated' && (
            <button
              onClick={() => signOut()}
              className="text-[12px] font-ui text-ink-soft bg-surface-alt rounded-lg px-3 py-1.5 hover:bg-border transition-colors"
            >
              ログアウト
            </button>
          )}
        </div>
      </div>
    </Card>
  );
}
