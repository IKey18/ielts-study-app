'use client';
import { Card, SectionLabel } from '@/components/ui';
import { useSyncStatus } from './SyncProvider';

const LABEL: Record<string, { text: string; tone: string }> = {
  'signed-out': { text: 'ログインすると端末間で同期されます', tone: 'text-ink-faint' },
  disabled:     { text: 'この環境では同期は無効です',         tone: 'text-ink-faint' },
  idle:         { text: '待機中',                             tone: 'text-ink-faint' },
  syncing:      { text: '同期中…',                            tone: 'text-ink-soft' },
  synced:       { text: '✓ 同期済み',                         tone: 'text-success' },
  error:        { text: '同期できませんでした',               tone: 'text-danger' },
};

function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });
}

export function SyncCard() {
  const sync = useSyncStatus();
  if (!sync) return null;

  const label      = LABEL[sync.phase] ?? LABEL.idle;
  const canRetry   = sync.phase === 'synced' || sync.phase === 'error' || sync.phase === 'idle';

  return (
    <Card className="p-5">
      <SectionLabel>データ同期</SectionLabel>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className={`text-[13px] font-jp font-medium ${label.tone}`}>{label.text}</p>
          {sync.lastSyncedAt && sync.phase !== 'error' && (
            <p className="text-[11px] font-ui text-ink-faint mt-0.5">
              最終同期 {clockTime(sync.lastSyncedAt)}
              {sync.syncedWords !== null && ` · 学習済み ${sync.syncedWords} 語`}
            </p>
          )}
          {sync.message && (
            <p className="text-[11px] font-jp text-ink-faint mt-0.5">{sync.message}</p>
          )}
          <p className="text-[11px] font-jp text-ink-faint mt-2 leading-relaxed">
            単語の学習状況・プロフィール・テスト結果・AI採点履歴が、同じ Google
            アカウントの端末すべてで共有されます。ダークモードと CBT
            モードは端末ごとの設定なので同期されません。
          </p>
        </div>
        <div className="shrink-0">
          <button
            onClick={sync.syncNow}
            disabled={!canRetry}
            className="text-[12px] font-ui text-ink-soft bg-surface-alt rounded-lg px-3 py-1.5 hover:bg-border disabled:opacity-40 transition-colors"
          >
            今すぐ同期
          </button>
        </div>
      </div>
    </Card>
  );
}
