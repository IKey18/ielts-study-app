'use client';
import { useState } from 'react';
import type { Passage } from '@/types';
import { fmt } from '@/lib/scoring';
import { useCountdown, useElapsed } from '@/hooks/useCountdown';
import { QuestionPanel } from './QuestionPanel';

interface Props {
  passage:       Passage;
  onComplete:    (answers: Record<number, string>, elapsedSecs: number) => void;
  onExit:        () => void;
  sharedRemaining?: number;    // if provided by full test, we display but don't manage the timer
}

export function ReadingSession({ passage, onComplete, onExit, sharedRemaining }: Props) {
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [tab,     setTab]     = useState<'passage' | 'questions'>('passage');
  const elapsed = useElapsed();

  function handleSubmit() {
    onComplete(answers, elapsed());
  }

  // Run our own clock only when the full test isn't driving one.
  const ownRemaining = useCountdown(passage.timeLimit, handleSubmit, sharedRemaining === undefined);
  const remaining    = sharedRemaining ?? ownRemaining;

  function handleAnswer(id: number, val: string) {
    setAnswers(prev => ({ ...prev, [id]: val }));
  }

  const allIds = passage.questionGroups.flatMap(g => g.questions.map(q => q.id));
  const answered = allIds.filter(id => answers[id]);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <div className="sticky top-0 bg-cbt-head text-white z-20 px-4 py-3 flex items-center gap-3">
        <button onClick={onExit} className="text-white/70 hover:text-white text-[13px] font-ui transition-colors shrink-0">
          ← 終了
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-ui font-semibold truncate">{passage.title}</p>
          <p className="text-[10px] text-white/60">{answered.length}/{allIds.length} 回答済み</p>
        </div>
        <div className={`font-mono text-[15px] font-bold shrink-0 ${remaining < 180 ? 'text-red-300' : remaining < 600 ? 'text-yellow-300' : 'text-white/80'}`}>
          {fmt(remaining)}
        </div>
      </div>

      {/* Mobile tab bar */}
      <div className="lg:hidden flex border-b border-border bg-surface sticky top-[52px] z-10">
        {(['passage', 'questions'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-[12px] font-ui font-medium transition-colors
              ${tab === t ? 'text-ink border-b-2 border-ink' : 'text-ink-faint'}`}
          >
            {t === 'passage' ? '読み物' : '設問'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Passage (left panel on desktop, tab on mobile) */}
        <div className={`${tab === 'passage' ? 'block' : 'hidden'} lg:block lg:w-[55%] overflow-y-auto px-4 py-6 border-r border-border`}>
          <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-1">{passage.topic}</p>
          <h2 className="text-[18px] font-en font-bold text-ink mb-6 leading-snug">{passage.title}</h2>
          {passage.source && (
            <p className="text-[10px] font-ui text-ink-faint mb-4 italic">{passage.source}</p>
          )}
          <div className="space-y-4">
            {passage.paragraphs.map(p => (
              <div key={p.label} className="flex gap-3">
                <span className="text-[13px] font-bold text-ink-faint w-5 shrink-0 pt-0.5">{p.label}</span>
                <p className="text-[13px] font-en text-ink leading-[1.8]">{p.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Questions (right panel on desktop, tab on mobile) */}
        <div className={`${tab === 'questions' ? 'block' : 'hidden'} lg:block lg:w-[45%] overflow-y-auto px-4 py-6`}>
          <QuestionPanel
            groups={passage.questionGroups}
            answers={answers}
            onChange={handleAnswer}
          />

          <div className="mt-8 pt-4 border-t border-border">
            <button
              onClick={handleSubmit}
              className="w-full bg-ink text-surface rounded-xl py-3 text-[14px] font-ui font-semibold hover:bg-ink-soft transition-colors"
            >
              提出する ({answered.length}/{allIds.length} 回答)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
