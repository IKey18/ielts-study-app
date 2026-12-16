'use client';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

/**
 * Points visitors at the saved grades. Hidden once signed in, so the owner's
 * daily screens stay as they were.
 */
export function SampleLink({ className = '' }: { className?: string }) {
  const { status } = useSession();
  if (status !== 'unauthenticated') return null;

  return (
    <Link
      href="/samples"
      className={`flex items-center justify-between bg-surface border border-border rounded-2xl p-4 text-left hover:border-border-strong hover:shadow-card transition-all ${className}`}
    >
      <span>
        <span className="block text-[14px] font-ui font-semibold text-ink">AI採点サンプル</span>
        <span className="block text-[12px] font-jp text-ink-faint mt-0.5">Claude が実際に返した採点結果を見られます</span>
      </span>
      <span className="text-ink-faint text-[18px] shrink-0 ml-4">→</span>
    </Link>
  );
}
