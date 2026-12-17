'use client';
import type { WritingFeedback } from '@/types';
import { writingBand, writingBandText } from '@/lib/skillScores';

interface Props {
  feedback: WritingFeedback;
  compact?: boolean;
}

function bandColor(b: number) {
  if (b >= 7.5) return 'text-success';
  if (b >= 6.5) return 'text-blue-600';
  if (b >= 5.5) return 'text-yellow-600';
  return 'text-red-500';
}

function barWidth(b: number) {
  const pct = Math.min(100, Math.max(0, Math.round(((b - 4) / 5) * 100)));
  return `${pct}%`;
}

function barBg(b: number) {
  if (b >= 7.5) return 'bg-success';
  if (b >= 6.5) return 'bg-blue-500';
  if (b >= 5.5) return 'bg-yellow-500';
  return 'bg-red-400';
}

const CRITERIA = [
  { key: 'ta' as const, label: 'Task Achievement' },
  { key: 'cc' as const, label: 'Coherence & Cohesion' },
  { key: 'lr' as const, label: 'Lexical Resource' },
  { key: 'gra' as const, label: 'Grammatical Range' },
];

export function WritingFeedbackPanel({ feedback, compact = false }: Props) {
  const { examiner } = feedback;
  return (
    <div className="space-y-4">
      {/* Overall band */}
      <div className="bg-surface border border-border rounded-2xl p-4">
        <div className="flex items-center gap-4">
          <div className="text-center shrink-0">
            <p className={`text-[36px] font-mono font-bold leading-none ${bandColor(writingBand(feedback))}`}>
              {writingBandText(feedback)}
            </p>
            <p className="text-[10px] font-jp text-ink-faint mt-1">{examiner ? '推定バンド' : 'Overall Band'}</p>
          </div>
          <div className="flex-1 space-y-2">
            {examiner && <p className="text-[10px] font-jp text-ink-faint">項目別（AIの点・補正前）</p>}
            {CRITERIA.map(c => (
              <div key={c.key} className="flex items-center gap-2">
                <span className="text-[10px] font-ui text-ink-faint w-[90px] shrink-0 truncate">{c.label}</span>
                <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${barBg(feedback[c.key])}`}
                    style={{ width: barWidth(feedback[c.key]) }}
                  />
                </div>
                <span className={`text-[11px] font-mono font-bold w-7 text-right ${bandColor(feedback[c.key])}`}>
                  {feedback[c.key].toFixed(1)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Claude reads low, so say what was corrected and on what evidence. */}
        {examiner && (
          <p className="mt-4 pt-3 border-t border-border text-[11px] font-jp text-ink-soft leading-relaxed">
            AIの点は <b className="font-mono text-ink">{feedback.band.toFixed(1)}</b> です。本番より低めに出るので、公式の答案に試験官が付けた点をもとに補正しました。
            {examiner.seen
              ? `AIが同じ点を付けた公式の答案${examiner.seen.answers}本では、試験官の点は${examiner.seen.low.toFixed(1)}〜${examiner.seen.high.toFixed(1)}でした。`
              : 'AIがこの点を付けた公式の答案はまだないので、推定は参考程度に見てください。'}
            {examiner.orMore && '高い点ほど根拠になる答案が少ないため、「7.5以上」までしか推定しません。'}
          </p>
        )}
      </div>

      {/* Focus */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
        <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-amber-700 mb-1.5">
          📌 最重要課題
        </p>
        <p className="text-[13px] font-jp text-amber-900 leading-relaxed">{feedback.focus}</p>
      </div>

      {/* Errors */}
      {!compact && feedback.errors.length > 0 && (
        <div className="bg-surface border border-border rounded-2xl p-4">
          <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">
            🔴 要修正
          </p>
          <div className="space-y-3">
            {feedback.errors.map((e, i) => (
              <div key={i} className="border-l-2 border-red-300 pl-3">
                <p className="text-[12px] font-en text-red-600 line-through">{e.original}</p>
                <p className="text-[12px] font-en text-success font-medium mt-0.5">→ {e.correction}</p>
                <p className="text-[11px] font-jp text-ink-soft mt-1">{e.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vocab */}
      {!compact && feedback.vocab.length > 0 && (
        <div className="bg-surface border border-border rounded-2xl p-4">
          <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">
            💡 語彙強化
          </p>
          <div className="space-y-2">
            {feedback.vocab.map((v, i) => (
              <div key={i} className="flex items-center gap-2 text-[12px]">
                <span className="font-en text-ink-soft bg-surface-alt px-2 py-0.5 rounded">{v.weak}</span>
                <span className="text-ink-faint">→</span>
                <span className="font-en font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{v.strong}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Structure + Strengths */}
      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-surface border border-border rounded-2xl p-4">
            <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">
              📐 構成
            </p>
            <p className="text-[12px] font-jp text-ink leading-relaxed">{feedback.structure}</p>
          </div>
          <div className="bg-surface border border-border rounded-2xl p-4">
            <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">
              ✅ よかった点
            </p>
            <p className="text-[12px] font-jp text-ink leading-relaxed">{feedback.strengths}</p>
          </div>
        </div>
      )}
    </div>
  );
}
