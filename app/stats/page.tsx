'use client';
import type { VocabCard, UserProfile, SkillScore, SkillScoreStore, WritingHistoryEntry, SpeakingHistoryEntry } from '@/types';
import { KEYS } from '@/lib/storage';
import { predictBand } from '@/lib/srs';
import { avgBand, overallBand, writingBand, writingBandText } from '@/lib/skillScores';
import { todayStr } from '@/lib/scoring';
import { useDaysUntil } from '@/hooks/useCountdown';
import { useLocalStorage } from '@/hooks/useLocalStorage';

/* ── helpers ───────────────────────────────────────────────── */
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate() - n); return todayStr(d); }

const STATE_COLORS: Record<string, string> = {
  new: 'bg-ink-faint', learning: 'bg-warm', review: 'bg-cbt-blue', mastered: 'bg-success',
};
const STATE_LABELS: Record<string, string> = {
  new: '未学習', learning: '学習中', review: 'レビュー', mastered: '習得済',
};

const BAND_COLOR = (b: number) =>
  b >= 7.5 ? '#3F6B4E' : b >= 6.5 ? '#C8A878' : '#9A3A2E';

/* ── small components ──────────────────────────────────────── */
function StatCard({ label, value, unit }: { label: string; value: number | string; unit?: string }) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-4 shadow-card text-center">
      <p className="text-[28px] font-mono font-bold text-ink leading-none">
        {value}{unit && <span className="text-[14px] text-ink-faint ml-0.5">{unit}</span>}
      </p>
      <p className="text-[11px] font-jp text-ink-faint mt-1">{label}</p>
    </div>
  );
}

function BandBadge({ band, label }: { band: number | null; label: string }) {
  return (
    <div className="text-center">
      <p className="text-[32px] font-mono font-bold leading-none" style={{ color: band ? BAND_COLOR(band) : '#9C988F' }}>
        {band !== null ? band.toFixed(1) : '—'}
      </p>
      <p className="text-[11px] font-jp text-ink-faint mt-1">{label}</p>
    </div>
  );
}

function ScoreRow({ score }: { score: SkillScore }) {
  const pct = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;
  return (
    <div className="flex items-center gap-3 py-2 border-b border-border last:border-0">
      <span className="text-[11px] font-mono text-ink-faint w-24 shrink-0">{score.date}</span>
      <span className="text-[11px] font-ui text-ink-faint shrink-0">{score.testType === 'fulltest' ? 'フルテスト' : '演習'}</span>
      <span className="flex-1 text-right text-[12px] font-mono text-ink">{score.correct}/{score.total} ({pct}%)</span>
      <span className="text-[13px] font-mono font-bold shrink-0" style={{ color: BAND_COLOR(parseFloat(score.band)) }}>
        {score.band}
      </span>
    </div>
  );
}

function MiniBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-mono text-ink-faint h-4">{value > 0 ? value : ''}</span>
      <div className="w-8 flex flex-col justify-end bg-surface-alt rounded-t-sm" style={{ height: 56 }}>
        <div className="w-full bg-cbt-blue/70 rounded-t-sm transition-all" style={{ height: `${pct}%` }} />
      </div>
      <span className="text-[9px] font-ui text-ink-faint">{label}</span>
    </div>
  );
}

function WritingRow({ entry }: { entry: WritingHistoryEntry }) {
  const d = new Date(entry.date);
  const date = `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
  return (
    <div className="flex items-center gap-3 py-2 border-b border-border last:border-0">
      <span className="text-[11px] font-mono text-ink-faint w-24 shrink-0">{date}</span>
      <span className="text-[11px] font-ui text-ink-faint shrink-0">{entry.taskType === 'task1' ? 'Task 1' : 'Task 2'}</span>
      <span className="flex-1 text-right text-[12px] font-ui text-ink truncate">{entry.taskLabel}</span>
      {!entry.feedback.examiner && <span className="text-[10px] font-jp text-ink-faint shrink-0">補正前</span>}
      <span className="text-[13px] font-mono font-bold shrink-0" style={{ color: BAND_COLOR(writingBand(entry.feedback)) }}>
        {writingBandText(entry.feedback)}
      </span>
    </div>
  );
}

function SpeakingRow({ entry }: { entry: SpeakingHistoryEntry }) {
  const d = new Date(entry.date);
  const date = `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2,'0')}/${String(d.getDate()).padStart(2,'0')}`;
  return (
    <div className="flex items-center gap-3 py-2 border-b border-border last:border-0">
      <span className="text-[11px] font-mono text-ink-faint w-24 shrink-0">{date}</span>
      <span className="text-[11px] font-ui text-ink-faint shrink-0">Part {entry.part}</span>
      <span className="flex-1 text-right text-[12px] font-ui text-ink truncate">{entry.question}</span>
      <span className="text-[13px] font-mono font-bold shrink-0" style={{ color: BAND_COLOR(entry.feedback.band) }}>
        {entry.feedback.band.toFixed(1)}
      </span>
    </div>
  );
}

/* ── page ─────────────────────────────────────────────────── */
const EMPTY_CARDS: VocabCard[]               = [];
const EMPTY_SCORES: SkillScoreStore          = { reading: [], listening: [] };
const EMPTY_WRITING: WritingHistoryEntry[]   = [];
const EMPTY_SPEAKING: SpeakingHistoryEntry[] = [];

export default function StatsPage() {
  const [cards]        = useLocalStorage<VocabCard[]>(KEYS.cards, EMPTY_CARDS);
  const [user]         = useLocalStorage<UserProfile | null>(KEYS.user, null);
  const [skillScores]  = useLocalStorage<SkillScoreStore>(KEYS.skillScores, EMPTY_SCORES);
  const [allWriting]   = useLocalStorage<WritingHistoryEntry[]>(KEYS.writingHistory, EMPTY_WRITING);
  const [allSpeaking]  = useLocalStorage<SpeakingHistoryEntry[]>(KEYS.speakingHistory, EMPTY_SPEAKING);

  const writingHistory  = allWriting.slice(0, 10);
  const speakingHistory = allSpeaking.slice(0, 10);

  const total    = cards.length;
  const mastered = cards.filter(c => c.state === 'mastered').length;
  const review   = cards.filter(c => c.state === 'review').length;
  const learning = cards.filter(c => c.state === 'learning').length;
  const newCards = cards.filter(c => c.state === 'new').length;

  const accuracy  = user?.recentAccuracy ?? 0.75;
  const streak    = user?.streak ?? 0;
  const studyDays = user?.dailyLog?.length ?? 0;

  const vocabBand = total > 0 ? predictBand(cards, accuracy, studyDays) : null;
  const rBand     = avgBand(skillScores.reading);
  const lBand     = avgBand(skillScores.listening);
  const wBand     = writingHistory.length  > 0 ? writingBand(writingHistory[0].feedback) : null;
  const sBand     = speakingHistory.length > 0 ? speakingHistory[0].feedback.band : null;
  const overall   = overallBand([lBand, rBand, wBand, sBand, vocabBand]);

  const target  = user?.targetScore ?? 7.0;
  const tgtPct  = Math.max(0, Math.min(100, ((target - 5.0) / 4.0) * 100));
  const ovPct   = overall ? Math.max(0, Math.min(100, ((overall - 5.0) / 4.0) * 100)) : 0;

  const daysLeft = useDaysUntil(user?.targetDate);

  const logMap = new Map<string, number>((user?.dailyLog ?? []).map(l => [l.date, l.words]));
  const last14 = Array.from({ length: 14 }, (_, i) => {
    const d = daysAgo(13 - i);
    return { label: d.slice(5), value: logMap.get(d) ?? 0 };
  });
  const maxWords = Math.max(...last14.map(d => d.value), 1);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-[22px] font-ui font-bold text-ink mb-1">Stats</h1>
        <p className="text-[13px] font-jp text-ink-faint mb-8">技能別スコア・語彙進捗・学習記録</p>

        {/* KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <StatCard label="連続日数"   value={streak}                             unit="日" />
          <StatCard label="習得済み語" value={mastered}                           unit="語" />
          <StatCard label="正答率"     value={Math.round(accuracy * 100)}         unit="%" />
          {daysLeft !== null
            ? <StatCard label="目標まで"  value={daysLeft} unit="日" />
            : <StatCard label="総学習日数" value={studyDays} unit="日" />}
        </div>

        {/* OVERALL + per-skill bands */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-6 shadow-card">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-4">技能別・OVERALL バンドスコア</p>

          {/* Overall big number */}
          <div className="flex items-baseline gap-2 mb-5">
            <span className="text-[52px] font-mono font-bold leading-none" style={{ color: overall ? BAND_COLOR(overall) : '#9C988F' }}>
              {overall !== null ? overall.toFixed(1) : '—'}
            </span>
            <div>
              <p className="text-[13px] font-ui text-ink-faint">Overall (推定)</p>
              <p className="text-[11px] font-jp text-ink-faint">目標: {target.toFixed(1)}</p>
            </div>
          </div>

          {/* Progress bar */}
          {overall !== null && (
            <div className="relative h-3 bg-surface-alt rounded-full overflow-hidden mb-1">
              <div className="absolute top-0 bottom-0 w-px bg-danger/60" style={{ left: `${tgtPct}%` }} />
              <div className="h-full rounded-full" style={{ width: `${ovPct}%`, backgroundColor: BAND_COLOR(overall) }} />
            </div>
          )}
          <div className="flex justify-between text-[10px] font-mono text-ink-faint mb-5">
            <span>5.0</span><span>6.0</span><span>7.0</span><span>8.0</span><span>9.0</span>
          </div>

          {/* Per-skill grid */}
          <div className="grid grid-cols-4 gap-3 border-t border-border pt-4">
            <BandBadge band={lBand} label="Listening" />
            <BandBadge band={rBand} label="Reading" />
            <BandBadge band={wBand} label="Writing" />
            <BandBadge band={sBand} label="Speaking" />
          </div>
          <div className="mt-3 text-right">
            <span className="text-[11px] font-jp text-ink-faint">
              Vocab 予測: {vocabBand !== null ? vocabBand.toFixed(1) : '—'} ／ W・S はAI採点の直近スコア{writingHistory[0]?.feedback.examiner && '（W は補正後）'}
            </span>
          </div>
        </div>

        {/* Reading history */}
        {skillScores.reading.length > 0 && (
          <div className="bg-surface border border-border rounded-2xl p-5 mb-4 shadow-card">
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">Reading — 直近スコア</p>
            {[...skillScores.reading].reverse().map((s, i) => <ScoreRow key={i} score={s} />)}
          </div>
        )}

        {/* Listening history */}
        {skillScores.listening.length > 0 && (
          <div className="bg-surface border border-border rounded-2xl p-5 mb-6 shadow-card">
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">Listening — 直近スコア</p>
            {[...skillScores.listening].reverse().map((s, i) => <ScoreRow key={i} score={s} />)}
          </div>
        )}

        {/* Writing history */}
        {writingHistory.length > 0 && (
          <div className="bg-surface border border-border rounded-2xl p-5 mb-4 shadow-card">
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">Writing — 直近AI採点</p>
            {writingHistory.map((e, i) => <WritingRow key={i} entry={e} />)}
          </div>
        )}

        {/* Speaking history */}
        {speakingHistory.length > 0 && (
          <div className="bg-surface border border-border rounded-2xl p-5 mb-6 shadow-card">
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">Speaking — 直近AI採点</p>
            {speakingHistory.map((e, i) => <SpeakingRow key={i} entry={e} />)}
          </div>
        )}

        {/* Vocab breakdown */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-6 shadow-card">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-4">
            語彙ブレークダウン <span className="font-normal">（全{total}語）</span>
          </p>
          {total > 0 ? (
            <>
              <div className="flex h-4 rounded-full overflow-hidden mb-3">
                {(['mastered', 'review', 'learning', 'new'] as const).map(s => {
                  const count = s === 'mastered' ? mastered : s === 'review' ? review : s === 'learning' ? learning : newCards;
                  const pct = Math.round((count / total) * 100);
                  return pct > 0 ? (
                    <div key={s} className={`${STATE_COLORS[s]} transition-all`} style={{ width: `${pct}%` }} title={`${STATE_LABELS[s]}: ${count}`} />
                  ) : null;
                })}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {(['mastered', 'review', 'learning', 'new'] as const).map(s => {
                  const count = s === 'mastered' ? mastered : s === 'review' ? review : s === 'learning' ? learning : newCards;
                  return (
                    <div key={s} className="text-center">
                      <div className={`w-3 h-3 rounded-sm ${STATE_COLORS[s]} mx-auto mb-1`} />
                      <p className="text-[18px] font-mono font-bold text-ink">{count}</p>
                      <p className="text-[10px] font-jp text-ink-faint">{STATE_LABELS[s]}</p>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="text-[13px] font-jp text-ink-faint">まだ学習データがありません。</p>
          )}
        </div>

        {/* Daily activity */}
        <div className="bg-surface border border-border rounded-2xl p-6 shadow-card">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-4">直近14日間の学習語数</p>
          {studyDays > 0 ? (
            <div className="flex items-end gap-1 justify-between px-1">
              {last14.map((d, i) => <MiniBar key={i} label={d.label} value={d.value} max={maxWords} />)}
            </div>
          ) : (
            <p className="text-[13px] font-jp text-ink-faint">学習を開始するとグラフが表示されます。</p>
          )}
        </div>
      </div>
    </div>
  );
}
