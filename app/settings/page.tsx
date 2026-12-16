'use client';
import { useState } from 'react';
import type { UserProfile, SrsMode, VocabCard } from '@/types';
import { readStorage, writeStorage, KEYS } from '@/lib/storage';
import { todayStr } from '@/lib/scoring';
import { DEFAULT_USER } from '@/hooks/useVocabStore';
import { useLocalStorage, useIsHydrated } from '@/hooks/useLocalStorage';
import { Card, SectionLabel, Toggle } from '@/components/ui';
import { useDarkMode } from '@/hooks/useDarkMode';
import { AuthStatus } from '@/components/auth/AuthStatus';
import { SyncCard } from '@/components/sync/SyncCard';

const SCORE_OPTIONS = [5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];
const WORD_OPTIONS  = [5, 10, 15, 20, 25, 30, 40, 50, 75, 100];

const inputCls = 'w-full bg-surface-alt border border-border rounded-lg px-3 py-2 text-[14px] font-ui text-ink focus:outline-none focus:border-border-strong transition-colors';
const selectCls = inputCls + ' cursor-pointer';

export default function SettingsPage() {
  const [user, setUser] = useLocalStorage<UserProfile>(KEYS.user, DEFAULT_USER);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [saved, setSaved] = useState(false);
  const { dark, toggle: toggleDark } = useDarkMode();
  const hydrated = useIsHydrated();

  function update(patch: Partial<UserProfile>) {
    setUser(prev => ({ ...prev, ...patch }));
    flashSaved();
  }

  function flashSaved() {
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  function resetVocab() {
    const today = todayStr();
    const cards = readStorage<VocabCard[]>(KEYS.cards, []).map(c => ({
      ...c,
      state:    'new' as const,
      ease:     2.5,
      interval: 0,
      due:      today,
      reps:     0,
      lapses:   0,
    }));
    writeStorage(KEYS.cards, cards);
    setResetConfirm(false);
    flashSaved();
  }

  if (!hydrated) return null;

  const today = todayStr();

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <SectionLabel>Settings</SectionLabel>
            <h1 className="text-2xl font-ui font-bold text-ink mt-1">設定</h1>
          </div>
          <span className={`text-[12px] font-ui text-success transition-opacity duration-300 ${saved ? 'opacity-100' : 'opacity-0'}`}>
            保存しました
          </span>
        </div>

        <div className="space-y-4">

          <AuthStatus />
          <SyncCard />

          {/* Profile */}
          <Card className="p-5">
            <SectionLabel>プロフィール</SectionLabel>
            <div className="mt-4 space-y-4">

              <div>
                <label className="block text-[12px] font-ui text-ink-soft mb-1.5">名前</label>
                <input
                  type="text"
                  value={user.name}
                  onChange={e => update({ name: e.target.value })}
                  placeholder="あなたの名前"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-ui text-ink-soft mb-1.5">目標バンドスコア</label>
                  <select
                    value={user.targetScore}
                    onChange={e => update({ targetScore: parseFloat(e.target.value) })}
                    className={selectCls}
                  >
                    {SCORE_OPTIONS.map(s => (
                      <option key={s} value={s}>{s.toFixed(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-ui text-ink-soft mb-1.5">試験予定日</label>
                  <input
                    type="date"
                    value={user.targetDate}
                    min={today}
                    onChange={e => update({ targetDate: e.target.value })}
                    className={inputCls}
                  />
                </div>
              </div>

            </div>
          </Card>

          {/* Study settings */}
          <Card className="p-5">
            <SectionLabel>学習設定</SectionLabel>
            <div className="mt-4 space-y-4">

              <div>
                <label className="block text-[12px] font-ui text-ink-soft mb-1.5">1日の新規単語数</label>
                <select
                  value={user.dailyNewWords}
                  onChange={e => update({ dailyNewWords: parseInt(e.target.value, 10) })}
                  className={selectCls}
                >
                  {WORD_OPTIONS.map(n => (
                    <option key={n} value={n}>{n} 語 / 日</option>
                  ))}
                </select>
                <p className="text-[11px] font-jp text-ink-faint mt-1.5">
                  多いほど早く語彙が増えますが、復習量も増えます。初心者は10語推奨。
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-[13px] font-ui font-medium text-ink">SRSモード</p>
                    <p className="text-[11px] font-jp text-ink-faint mt-0.5">
                      {user.srsMode === 'simple'
                        ? 'シンプル — ○/× の2択。直感的で初心者向け。'
                        : 'Anki — Again/Hard/Good/Easy の4段階。より細かい間隔調整。'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-4">
                    <span className={`text-[11px] font-ui ${user.srsMode === 'simple' ? 'text-ink font-semibold' : 'text-ink-faint'}`}>
                      Simple
                    </span>
                    <Toggle
                      value={user.srsMode === 'anki'}
                      onChange={v => update({ srsMode: (v ? 'anki' : 'simple') as SrsMode })}
                    />
                    <span className={`text-[11px] font-ui ${user.srsMode === 'anki' ? 'text-ink font-semibold' : 'text-ink-faint'}`}>
                      Anki
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </Card>

          {/* Appearance */}
          <Card className="p-5">
            <SectionLabel>表示</SectionLabel>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-[13px] font-ui font-medium text-ink">ダークモード</p>
                <p className="text-[11px] font-jp text-ink-faint mt-0.5">夜間学習に目が疲れにくい暗いテーマ</p>
              </div>
              <Toggle value={dark} onChange={toggleDark} />
            </div>
          </Card>

          {/* Reminders */}
          <Card className="p-5">
            <SectionLabel>リマインダー</SectionLabel>
            <p className="text-[11px] font-jp text-ink-faint mt-1 mb-4">ブラウザの通知許可が必要です（準備中）</p>
            <div className="space-y-3">
              {(
                [
                  { key: 'morning', label: '朝の学習', timeKey: 'morningTime' },
                  { key: 'noon',    label: '昼の復習', timeKey: null },
                  { key: 'night',   label: '夜の復習', timeKey: 'nightTime' },
                ] as const
              ).map(({ key, label, timeKey }) => (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Toggle
                      value={user.reminders[key]}
                      onChange={v => update({ reminders: { ...user.reminders, [key]: v } })}
                    />
                    <span className="text-[13px] font-ui text-ink">{label}</span>
                  </div>
                  {timeKey && user.reminders[key] && (
                    <input
                      type="time"
                      value={user.reminders[timeKey]}
                      onChange={e => update({ reminders: { ...user.reminders, [timeKey]: e.target.value } })}
                      className="bg-surface-alt border border-border rounded-lg px-2 py-1 text-[13px] font-mono text-ink focus:outline-none focus:border-border-strong"
                    />
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Danger zone */}
          <Card className="p-5">
            <SectionLabel>データ管理</SectionLabel>
            <div className="mt-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[13px] font-ui font-medium text-ink">語彙進捗をリセット</p>
                  <p className="text-[11px] font-jp text-ink-faint mt-0.5">
                    全単語のSRS状態を「未学習」に戻します。学習記録・スコアは保持されます。
                  </p>
                </div>
                {resetConfirm ? (
                  <div className="flex gap-2 shrink-0">
                    <button
                      onClick={resetVocab}
                      className="text-[12px] font-ui font-semibold text-white bg-danger rounded-lg px-3 py-1.5 hover:opacity-90 transition-opacity"
                    >
                      実行
                    </button>
                    <button
                      onClick={() => setResetConfirm(false)}
                      className="text-[12px] font-ui text-ink-soft bg-surface-alt rounded-lg px-3 py-1.5 hover:bg-border transition-colors"
                    >
                      キャンセル
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setResetConfirm(true)}
                    className="shrink-0 text-[12px] font-ui font-semibold text-danger border border-danger/40 rounded-lg px-3 py-1.5 hover:bg-danger/5 transition-colors"
                  >
                    リセット
                  </button>
                )}
              </div>
            </div>
          </Card>

        </div>

        <p className="text-center text-[11px] font-jp text-ink-faint mt-8">
          変更はすべて自動保存されます
        </p>
        <p className="text-center text-[11px] font-jp text-ink-faint mt-2">
          単語の一部は{' '}
          <a href="https://www.newgeneralservicelist.com/" target="_blank" rel="noreferrer" className="underline hover:text-ink">
            NGSL / NAWL
          </a>
          （Browne, Culligan & Phillips）をもとに選定 ·{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ja" target="_blank" rel="noreferrer" className="underline hover:text-ink">
            CC BY-SA 4.0
          </a>
        </p>
      </div>
    </div>
  );
}
