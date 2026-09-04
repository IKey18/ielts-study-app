'use client';
import { useEffect, useRef } from 'react';
import type { Passage } from '@/types';
import { checkAnswer } from '@/lib/checkAnswer';
import { estimateBand, fmt, todayStr } from '@/lib/scoring';
import { saveSkillScore } from '@/lib/skillScores';
import { QuestionPanel } from './QuestionPanel';
import { Btn } from '@/components/ui';

interface Props {
  passage:     Passage;
  answers:     Record<number, string>;
  elapsedSecs: number;
  onBack:      () => void;
  onRetry:     () => void;
}

function countCorrect(passage: Passage, answers: Record<number, string>): { correct: number; total: number } {
  let correct = 0, total = 0;
  for (const g of passage.questionGroups) {
    if (g.type === 'tfng' || g.type === 'multiple_choice') {
      for (const q of g.questions) {
        total++;
        if (checkAnswer(answers[q.id] ?? '', q.answer)) correct++;
      }
    } else if (g.type === 'matching_headings') {
      for (const q of g.questions) {
        total++;
        if (checkAnswer(answers[q.id] ?? '', q.answer)) correct++;
      }
    } else if (g.type === 'sentence_completion') {
      for (const q of g.questions) {
        total++;
        if (checkAnswer(answers[q.id] ?? '', q.answer, 'sentence_completion')) correct++;
      }
    }
  }
  return { correct, total };
}

export function ReadingResult({ passage, answers, elapsedSecs, onBack, onRetry }: Props) {
  const { correct, total } = countCorrect(passage, answers);
  const pct  = total > 0 ? Math.round((correct / total) * 100) : 0;
  const band = estimateBand(correct, total);
  const savedRef = useRef(false);
  useEffect(() => {
    if (savedRef.current) return;
    savedRef.current = true;
    saveSkillScore({ skill: 'reading', date: todayStr(), correct, total, band, testType: 'practice' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Back button */}
        <button onClick={onBack} className="text-[13px] font-ui text-ink-faint hover:text-ink mb-6 flex items-center gap-1">
          ← 演習選択へ
        </button>

        {/* Score card */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-6 shadow-card">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-1">{passage.title}</p>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <p className="text-[32px] font-mono font-bold text-ink">{correct}<span className="text-[18px] text-ink-faint">/{total}</span></p>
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
          <p className="text-center text-[12px] font-mono text-ink-faint mt-4">
            解答時間 {fmt(elapsedSecs)}
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mb-8">
          <Btn variant="ghost" size="md" onClick={onRetry} className="flex-1">もう一度</Btn>
          <Btn variant="primary" size="md" onClick={onBack} className="flex-1">演習選択へ</Btn>
        </div>

        {/* Question review */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-4">解答レビュー</p>
          <QuestionPanel
            groups={passage.questionGroups}
            answers={answers}
            onChange={() => {}}
            submitted
          />
        </div>
      </div>
    </div>
  );
}
