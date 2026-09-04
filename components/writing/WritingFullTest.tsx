'use client';
import { useState } from 'react';
import type { WritingTestSet, WritingFeedback } from '@/types';
import { fmt } from '@/lib/scoring';
import { useCountdown } from '@/hooks/useCountdown';
import { WritingPractice } from './WritingPractice';
import { WritingFeedbackPanel } from './WritingFeedbackPanel';

interface Props {
  testSet: WritingTestSet;
  onExit:  () => void;
}

const TOTAL_SECS = 60 * 60;

export function WritingFullTest({ testSet, onExit }: Props) {
  const [step,       setStep]       = useState<'task1' | 'task2' | 'results'>('task1');
  const [t1Feedback, setT1Feedback] = useState<WritingFeedback | null>(null);
  const [t2Feedback, setT2Feedback] = useState<WritingFeedback | null>(null);

  // The clock stops once both tasks are submitted.
  const remaining = useCountdown(TOTAL_SECS, () => setStep('results'), step !== 'results');

  if (step === 'results') {
    return (
      <div className="min-h-screen bg-bg">
        <div className="sticky top-0 bg-cbt-head text-white z-30 px-4 py-3 flex items-center gap-3">
          <button onClick={onExit} className="text-white/70 hover:text-white text-[13px] font-ui">← ホームへ</button>
          <span className="flex-1 text-[13px] font-ui font-semibold">フルテスト結果</span>
        </div>
        <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">
          <div>
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">Task 1 — {testSet.t1.label}</p>
            {t1Feedback
              ? <WritingFeedbackPanel feedback={t1Feedback} />
              : <div className="bg-surface border border-border rounded-2xl p-6 text-center">
                  <div className="inline-flex items-center gap-2 text-ink-soft">
                    <span className="animate-spin text-[18px]">◌</span>
                    <span className="text-[13px] font-ui">AI採点中...</span>
                  </div>
                </div>
            }
          </div>
          <div>
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">Task 2 — {testSet.t2.label}</p>
            {t2Feedback
              ? <WritingFeedbackPanel feedback={t2Feedback} />
              : <div className="bg-surface border border-border rounded-2xl p-6 text-center">
                  <div className="inline-flex items-center gap-2 text-ink-soft">
                    <span className="animate-spin text-[18px]">◌</span>
                    <span className="text-[13px] font-ui">AI採点中...</span>
                  </div>
                </div>
            }
          </div>
          <button onClick={onExit} className="w-full bg-ink text-surface rounded-xl py-3 text-[14px] font-ui font-semibold hover:bg-ink-soft transition-colors">
            演習選択へ戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <div className="sticky top-0 bg-cbt-head text-white z-30 px-4 py-2 flex items-center gap-3">
        <button onClick={onExit}
          className="text-white/70 hover:text-white text-[13px] font-ui shrink-0">← 中断</button>
        <div className="flex gap-2 flex-1">
          {(['task1', 'task2'] as const).map(t => (
            <span key={t}
              className={`px-3 py-1 rounded text-[11px] font-ui font-medium
                ${step === t ? 'bg-white/20 text-white' : 'text-white/50'}`}
            >
              {t === 'task1' ? 'Task 1' : 'Task 2'}
            </span>
          ))}
        </div>
        <span className={`font-mono text-[15px] font-bold shrink-0 ${remaining < 300 ? 'text-red-300' : remaining < 600 ? 'text-yellow-300' : 'text-white/80'}`}>
          {fmt(remaining)}
        </span>
      </div>

      {step === 'task1' && (
        <WritingPractice
          task={testSet.t1}
          timeLimit={TOTAL_SECS}
          sharedRemaining={remaining}
          onExit={onExit}
          onSubmit={() => setStep('task2')}
          onFeedbackReady={fb => setT1Feedback(fb)}
        />
      )}
      {step === 'task2' && (
        <WritingPractice
          task={testSet.t2}
          timeLimit={TOTAL_SECS}
          sharedRemaining={remaining}
          onExit={onExit}
          onSubmit={() => setStep('results')}
          onFeedbackReady={fb => setT2Feedback(fb)}
        />
      )}
    </div>
  );
}
