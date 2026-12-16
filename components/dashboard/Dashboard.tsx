'use client';
import Link from 'next/link';
import type { VocabCard, UserProfile, SkillScoreStore } from '@/types';
import { Card, ProgressBar, SectionLabel } from '@/components/ui';
import { SampleLink } from '@/components/samples/SampleLink';
import { avgBand, overallBand } from '@/lib/skillScores';
import { todayStr } from '@/lib/scoring';
import { useDaysUntil } from '@/hooks/useCountdown';

const SKILLS = [
  { id: 'listening', label: 'Listening', icon: '◎', href: '/listening', desc: 'Section 1–4 · 40問' },
  { id: 'reading',   label: 'Reading',   icon: '▤', href: '/reading',   desc: 'Passage 1–3 · 40問' },
  { id: 'writing',   label: 'Writing',   icon: '✦', href: '/writing',   desc: 'Task 1 + 2 · 60分' },
  { id: 'speaking',  label: 'Speaking',  icon: '◉', href: '/speaking',  desc: 'Part 1–3 · 模範解答' },
];

interface Props {
  cards:         VocabCard[];
  user:          UserProfile;
  onStartVocab:  () => void;
  bandScore:     number;
  skillScores:   SkillScoreStore;
  writingBand:   number | null;
  speakingBand:  number | null;
}

export function Dashboard({ cards, user, onStartVocab, bandScore, skillScores, writingBand, speakingBand }: Props) {
  const today = todayStr();
  const dueCount      = cards.filter(c => c.state !== 'mastered' && c.state !== 'new' && c.due <= today).length;
  const newCount      = Math.min(cards.filter(c => c.state === 'new').length, user.dailyNewWords);
  const masteredCount = cards.filter(c => c.state === 'mastered').length;
  const todayDone     = user.doneToday;
  const dailyGoal     = user.dailyNewWords + Math.min(dueCount, 60);

  const now = new Date().getHours();
  const greeting = now < 12 ? 'おはようございます' : now < 18 ? 'こんにちは' : 'こんばんは';

  const daysLeft = useDaysUntil(user.targetDate);

  // Band scores
  const rBand = avgBand(skillScores.reading);
  const lBand = avgBand(skillScores.listening);
  const overall = overallBand([lBand, rBand, writingBand, speakingBand, bandScore]) ?? bandScore;

  const skillBand: Record<string, number | null> = {
    listening: lBand,
    reading:   rBand,
    writing:   writingBand,
    speaking:  speakingBand,
  };

  return (
    <div className="min-h-screen bg-bg pb-6">
      {/* Header */}
      <div className="px-5 pt-8 pb-6">
        <p className="text-[12px] font-jp text-ink-faint mb-1">
          {/* No name set yet: greet without a dangling "、さん". */}
          {user.name ? `${greeting}、${user.name}さん` : greeting}
        </p>
        <h1 className="text-2xl font-ui font-bold text-ink">今日の学習</h1>
      </div>

      <div className="px-4 space-y-4 max-w-2xl mx-auto">
        <SampleLink />

        {/* KPI row */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-4 text-center">
            <p className="text-[28px] font-mono font-bold text-ink leading-none">{user.streak}</p>
            <p className="text-[11px] font-jp text-ink-faint mt-1">連続日数</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-[28px] font-mono font-bold text-ink leading-none">{overall.toFixed(1)}</p>
            <p className="text-[11px] font-jp text-ink-faint mt-1">予測 Overall</p>
          </Card>
          <Card className="p-4 text-center">
            <p className="text-[28px] font-mono font-bold text-ink leading-none">{masteredCount}</p>
            <p className="text-[11px] font-jp text-ink-faint mt-1">習得済み</p>
          </Card>
        </div>

        {/* Vocab session */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <SectionLabel>Vocabulary</SectionLabel>
            {daysLeft !== null && (
              <span className="text-[11px] font-mono text-ink-faint">{daysLeft}日後に試験</span>
            )}
          </div>

          <div className="flex items-center justify-between mb-2">
            <p className="text-[13px] font-ui text-ink">
              今日: <span className="font-semibold">{todayDone}</span>/{dailyGoal} 語
            </p>
            <p className="text-[12px] font-ui text-ink-faint">
              復習 {dueCount} · 新規 {newCount}
            </p>
          </div>
          <ProgressBar value={todayDone} max={Math.max(dailyGoal, 1)} height={5} />

          <button
            onClick={onStartVocab}
            className="mt-4 w-full bg-ink text-surface rounded-xl py-3 text-[14px] font-ui font-semibold hover:bg-ink-soft transition-colors"
          >
            {dueCount + newCount > 0 ? `学習開始 (${dueCount + newCount}問)` : '今日の単語は完了！'}
          </button>
        </Card>

        {/* Skills grid with scores */}
        <div>
          <SectionLabel>4技能</SectionLabel>
          <div className="grid grid-cols-2 gap-3 mt-3">
            {SKILLS.map(s => {
              const band = skillBand[s.id];
              return (
                <Link key={s.id} href={s.href}>
                  <Card className="p-4 h-full hover:border-border-strong transition-colors">
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-[20px] leading-none">{s.icon}</p>
                      {band !== null
                        ? <span className="text-[11px] font-mono font-bold text-success bg-success/10 px-1.5 py-0.5 rounded-md">{band.toFixed(1)}</span>
                        : <span className="text-[11px] font-mono text-ink-faint">—</span>
                      }
                    </div>
                    <p className="text-[14px] font-ui font-semibold text-ink mt-2">{s.label}</p>
                    <p className="text-[11px] font-ui text-ink-faint mt-0.5">{s.desc}</p>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Vocab band detail */}
        <Card className="p-5">
          <SectionLabel>技能別スコア（直近平均）</SectionLabel>
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              { label: 'Listening', band: lBand },
              { label: 'Reading',   band: rBand },
              { label: 'Writing',   band: writingBand },
              { label: 'Speaking',  band: speakingBand },
            ].map(({ label, band: b }) => (
              <div key={label} className="text-center">
                <p className={`text-[22px] font-mono font-bold ${label === 'Overall' ? 'text-ink' : 'text-ink-soft'}`}>
                  {b !== null ? b.toFixed(1) : '—'}
                </p>
                <p className="text-[10px] font-jp text-ink-faint mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-[10px] font-jp text-ink-faint mt-3">
            ※ L/R は演習結果の平均。W/S はAI採点の直近スコア。Overall は利用可能スコアの平均。
          </p>
        </Card>

        {/* Recent activity */}
        {user.dailyLog.length > 0 && (
          <Card className="p-5">
            <SectionLabel>今週の学習</SectionLabel>
            <div className="flex items-end gap-2 mt-4">
              {user.dailyLog.slice(-7).map((day, i) => {
                const week = user.dailyLog.slice(-7);
                const max = Math.max(...week.map(d => d.words), 1);
                const barH = Math.max(4, Math.round((day.words / max) * 56));
                const isToday = day.date === today;
                const dow = ['日','月','火','水','木','金','土'][new Date(day.date + 'T12:00:00').getDay()];
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    {day.words > 0 && (
                      <span className={`text-[10px] font-mono ${isToday ? 'text-ink font-bold' : 'text-ink-faint'}`}>
                        {day.words}
                      </span>
                    )}
                    <div
                      className={`w-full rounded-sm transition-all ${isToday ? 'bg-ink' : 'bg-border-strong'}`}
                      style={{ height: barH }}
                    />
                    <span className={`text-[10px] font-jp mt-0.5 ${isToday ? 'text-ink font-bold' : 'text-ink-faint'}`}>
                      {dow}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
