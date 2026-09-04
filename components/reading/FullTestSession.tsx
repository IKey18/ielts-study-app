'use client';
import { useState } from 'react';
import type { ReadingTestSet, Passage } from '@/types';
import { fmt } from '@/lib/scoring';
import { useCountdown, useElapsed } from '@/hooks/useCountdown';
import { getTotalQuestions } from '@/data/reading';
import { QuestionPanel } from './QuestionPanel';

export interface FullTestResult {
  testSet:    ReadingTestSet;
  allAnswers: Record<number, Record<number, string>>; // keyed by passage id
  elapsedSecs: number;
}

interface Props {
  testSet:    ReadingTestSet;
  onComplete: (result: FullTestResult) => void;
  onExit:     () => void;
}

const TOTAL_SECS = 60 * 60;

export function FullTestSession({ testSet, onComplete, onExit }: Props) {
  const [passageIdx, setPassageIdx] = useState(0);
  const [tab,        setTab]        = useState<'passage' | 'questions'>('passage');
  const [allAnswers, setAllAnswers] = useState<Record<number, Record<number, string>>>({});
  const elapsed = useElapsed();

  const passage: Passage = testSet.passages[passageIdx];
  const answers = allAnswers[passage.id] ?? {};

  function handleAnswer(id: number, val: string) {
    setAllAnswers(prev => ({
      ...prev,
      [passage.id]: { ...(prev[passage.id] ?? {}), [id]: val },
    }));
  }

  function handleSubmit() {
    onComplete({ testSet, allAnswers, elapsedSecs: elapsed() });
  }

  const remaining = useCountdown(TOTAL_SECS, handleSubmit);

  const allIds = passage.questionGroups.flatMap(g => g.questions.map(q => q.id));
  const answered = allIds.filter(id => answers[id]);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* CBT Header */}
      <div className="sticky top-0 bg-cbt-head text-white z-20 px-4 py-3 flex items-center gap-3">
        <button onClick={onExit} className="text-white/70 hover:text-white text-[13px] font-ui transition-colors shrink-0">
          ← 中断
        </button>

        {/* Passage tabs */}
        <div className="flex gap-1 flex-1 overflow-x-auto">
          {testSet.passages.map((p, i) => {
            const pAnswers = allAnswers[p.id] ?? {};
            const pTotal   = getTotalQuestions(p);
            const pDone    = Object.values(pAnswers).filter(v => v && v.length > 0).length;
            return (
              <button
                key={p.id}
                onClick={() => { setPassageIdx(i); setTab('passage'); }}
                className={`px-3 py-1 rounded text-[11px] font-ui font-medium whitespace-nowrap transition-colors
                  ${i === passageIdx ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
              >
                P{i + 1} {pDone}/{pTotal}
              </button>
            );
          })}
        </div>

        <div className={`font-mono text-[15px] font-bold shrink-0 ${remaining < 300 ? 'text-red-300' : remaining < 900 ? 'text-yellow-300' : 'text-white/80'}`}>
          {fmt(remaining)}
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="lg:hidden flex border-b border-border bg-surface sticky top-[52px] z-10">
        {(['passage', 'questions'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-[12px] font-ui font-medium transition-colors
              ${tab === t ? 'text-ink border-b-2 border-ink' : 'text-ink-faint'}`}
          >
            {t === 'passage' ? '読み物' : '設問'}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Passage */}
        <div className={`${tab === 'passage' ? 'block' : 'hidden'} lg:block lg:w-[55%] overflow-y-auto px-4 py-6 border-r border-border`}>
          <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-1">{passage.topic}</p>
          <h2 className="text-[18px] font-en font-bold text-ink mb-6 leading-snug">{passage.title}</h2>
          {passage.source && <p className="text-[10px] font-ui text-ink-faint mb-4 italic">{passage.source}</p>}
          <div className="space-y-4">
            {passage.paragraphs.map(p => (
              <div key={p.label} className="flex gap-3">
                <span className="text-[13px] font-bold text-ink-faint w-5 shrink-0 pt-0.5">{p.label}</span>
                <p className="text-[13px] font-en text-ink leading-[1.8]">{p.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Questions */}
        <div className={`${tab === 'questions' ? 'block' : 'hidden'} lg:block lg:w-[45%] overflow-y-auto px-4 py-6`}>
          <QuestionPanel
            groups={passage.questionGroups}
            answers={answers}
            onChange={handleAnswer}
          />

          <div className="mt-8 space-y-3 pt-4 border-t border-border">
            {passageIdx < testSet.passages.length - 1 ? (
              <button
                onClick={() => { setPassageIdx(i => i + 1); setTab('passage'); }}
                className="w-full bg-cbt-blue text-white rounded-xl py-3 text-[14px] font-ui font-semibold hover:opacity-90 transition-opacity"
              >
                次のパッセージへ →
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="w-full bg-ink text-surface rounded-xl py-3 text-[14px] font-ui font-semibold hover:bg-ink-soft transition-colors"
              >
                テスト提出 ({answered.length}/{allIds.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
