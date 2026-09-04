'use client';
import { useState, useEffect, useRef } from 'react';
import type { Passage } from '@/types';
import type { FullTestResult } from './FullTestSession';
import { checkAnswer } from '@/lib/checkAnswer';
import { estimateBand, fmt, todayStr } from '@/lib/scoring';
import { saveSkillScore } from '@/lib/skillScores';
import { Btn } from '@/components/ui';
import { QuestionPanel } from './QuestionPanel';

interface Props {
  result:  FullTestResult;
  onBack:  () => void;
}

function countPassage(p: Passage, answers: Record<number, string>) {
  let correct = 0, total = 0;
  for (const g of p.questionGroups) {
    for (const q of g.questions) {
      total++;
      const type = g.type === 'sentence_completion' ? 'sentence_completion' : undefined;
      if (checkAnswer(answers[q.id] ?? '', q.answer, type)) correct++;
    }
  }
  return { correct, total };
}

export function FullTestResult({ result, onBack }: Props) {
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);
  const { testSet, allAnswers, elapsedSecs } = result;

  const totals = testSet.passages.map(p => countPassage(p, allAnswers[p.id] ?? {}));
  const grandCorrect = totals.reduce((s, t) => s + t.correct, 0);
  const grandTotal   = totals.reduce((s, t) => s + t.total, 0);
  const pct  = grandTotal > 0 ? Math.round((grandCorrect / grandTotal) * 100) : 0;
  const band = estimateBand(grandCorrect, grandTotal);
  const savedRef = useRef(false);
  useEffect(() => {
    if (savedRef.current) return;
    savedRef.current = true;
    saveSkillScore({ skill: 'reading', date: todayStr(), correct: grandCorrect, total: grandTotal, band, testType: 'fulltest' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button onClick={onBack} className="text-[13px] font-ui text-ink-faint hover:text-ink mb-6 flex items-center gap-1">
          ← 演習選択へ
        </button>

        {/* Overall score */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-4 shadow-card">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-1">
            {result.testSet.label} — フルテスト結果
          </p>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <p className="text-[32px] font-mono font-bold text-ink">{grandCorrect}<span className="text-[18px] text-ink-faint">/{grandTotal}</span></p>
              <p className="text-[11px] font-jp text-ink-faint mt-1">正解数</p>
            </div>
            <div className="text-center">
              <p className="text-[32px] font-mono font-bold text-ink">{pct}<span className="text-[18px] text-ink-faint">%</span></p>
              <p className="text-[11px] font-jp text-ink-faint mt-1">正答率</p>
            </div>
            <div className="text-center">
              <p className="text-[32px] font-mono font-bold text-ink">{band}</p>
              <p className="text-[11px] font-jp text-ink-faint mt-1">予測バンド</p>
            </div>
          </div>
          <p className="text-center text-[12px] font-mono text-ink-faint mt-4">解答時間 {fmt(elapsedSecs)}</p>
        </div>

        {/* Per-passage breakdown */}
        <div className="space-y-2 mb-6">
          {testSet.passages.map((p, i) => {
            const { correct, total } = totals[i];
            return (
              <div key={p.id} className="bg-surface border border-border rounded-xl px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[13px] font-ui font-semibold text-ink">Passage {i + 1}: {p.title}</p>
                    <p className="text-[11px] font-ui text-ink-faint">{p.topic}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[16px] font-mono font-bold text-ink">{correct}/{total}</p>
                    <button
                      onClick={() => setReviewIdx(reviewIdx === i ? null : i)}
                      className="text-[10px] font-ui text-ink-faint hover:text-ink transition-colors"
                    >
                      {reviewIdx === i ? '閉じる' : 'レビュー'}
                    </button>
                  </div>
                </div>
                {reviewIdx === i && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <QuestionPanel
                      groups={p.questionGroups}
                      answers={allAnswers[p.id] ?? {}}
                      onChange={() => {}}
                      submitted
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <Btn variant="primary" size="lg" onClick={onBack} className="w-full">演習選択へ</Btn>
      </div>
    </div>
  );
}
