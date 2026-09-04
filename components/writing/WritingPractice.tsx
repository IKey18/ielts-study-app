'use client';
import { useState, useCallback } from 'react';
import type { WritingTask1, WritingTask2, WritingFeedback, WritingHistoryEntry } from '@/types';
import { fmt } from '@/lib/scoring';
import { saveEntry } from '@/lib/writingHistory';
import { signIn } from 'next-auth/react';

type AuthIssue = 'SIGN_IN' | 'NOT_ALLOWED';
import { useCountdown, useElapsed } from '@/hooks/useCountdown';
import { WritingFeedbackPanel } from './WritingFeedbackPanel';
import { Task1Chart } from './Task1Chart';

type Task = WritingTask1 | WritingTask2;
function isTask1(t: Task): t is WritingTask1 { return 'chartData' in t; }

interface Props {
  task:              Task;
  timeLimit:         number;
  sharedRemaining?:  number;
  onExit:            () => void;
  onSubmit?:         (essay: string, secs: number) => void;
  onFeedbackReady?:  (feedback: WritingFeedback) => void;
}

function wordCount(text: string) {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

export function WritingPractice({ task, timeLimit, sharedRemaining, onExit, onSubmit, onFeedbackReady }: Props) {
  const minWords  = isTask1(task) ? 150 : 250;
  const [essay,       setEssay]      = useState('');
  const [showModel,   setShowModel]  = useState(false);
  const [submitted,   setSubmitted]  = useState(false);
  const [grading,     setGrading]    = useState(false);
  const [feedback,    setFeedback]   = useState<WritingFeedback | null>(null);
  const [gradeError,  setGradeError] = useState(false);
  const [authIssue,   setAuthIssue]  = useState<AuthIssue | null>(null);
  const elapsed = useElapsed();
  const wc = wordCount(essay);

  const handleSubmit = useCallback(async () => {
    if (submitted) return;
    setSubmitted(true);
    onSubmit?.(essay, elapsed());

    if (essay.trim().length < 20) return;

    setGrading(true);
    setGradeError(false);
    try {
      const res = await fetch('/api/writing/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          essay,
          taskType: isTask1(task) ? 'task1' : 'task2',
          prompt: task.prompt,
        }),
      });

      if (!res.ok) {
        const e = await res.json().catch(() => ({})) as { error?: string; code?: string };
        if (e.code === 'SIGN_IN' || e.code === 'NOT_ALLOWED') { setAuthIssue(e.code); return; }
        throw new Error(e.error || 'grading failed');
      }

      // The route enforces the schema server-side, so the body is the feedback itself.
      const fb = await res.json() as WritingFeedback;
      setFeedback(fb);
      onFeedbackReady?.(fb);

      const entry: WritingHistoryEntry = {
        id:        Date.now().toString(),
        date:      new Date().toISOString(),
        taskType:  isTask1(task) ? 'task1' : 'task2',
        taskId:    task.id,
        taskLabel: task.label,
        prompt:    task.prompt,
        answer:    essay,
        wordCount: wc,
        feedback:  fb,
      };
      saveEntry(entry);
    } catch {
      setGradeError(true);
    } finally {
      setGrading(false);
    }
  }, [submitted, essay, task, wc, elapsed, onSubmit, onFeedbackReady]);

  const ownRemaining     = useCountdown(timeLimit, handleSubmit, sharedRemaining === undefined);
  const displayRemaining = sharedRemaining ?? ownRemaining;

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <div className="sticky top-0 bg-cbt-head text-white z-20 px-4 py-3 flex items-center gap-3">
        <button onClick={onExit} className="text-white/70 hover:text-white text-[13px] font-ui shrink-0">← 戻る</button>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] font-ui font-semibold truncate">{task.label}</p>
        </div>
        <span className={`font-mono text-[15px] font-bold shrink-0 ${displayRemaining < 300 ? 'text-red-300' : displayRemaining < 600 ? 'text-yellow-300' : 'text-white/80'}`}>
          {fmt(displayRemaining)}
        </span>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Prompt + Chart */}
        <div className="lg:w-[45%] overflow-y-auto border-b lg:border-b-0 lg:border-r border-border px-4 py-6">
          <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-3">
            {isTask1(task) ? 'Academic Writing Task 1' : 'Academic Writing Task 2'}
          </p>

          {isTask1(task) && (
            <div className="mb-5">
              <p className="text-[11px] font-ui text-ink-faint mb-2 italic">{task.chartDesc}</p>
              {/* Visual chart (Line / Bar / Pie) */}
              <div className="mb-3 bg-surface-alt rounded-xl p-3 overflow-x-auto">
                <Task1Chart task={task} />
              </div>
              {/* Data table */}
              <div className="overflow-x-auto">
              <table className="w-full text-[12px] font-en border-collapse">
                <thead>
                  <tr className="bg-surface-alt">
                    {task.chartData.headers.map(h => (
                      <th key={h} className="border border-border px-3 py-1.5 text-left font-semibold text-ink">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {task.chartData.rows.map((row, i) => (
                    <tr key={i} className={i % 2 === 0 ? 'bg-surface' : 'bg-surface-alt'}>
                      {row.map((cell, j) => (
                        <td key={j} className="border border-border px-3 py-1.5 text-ink">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          )}

          <div className="bg-surface border border-border rounded-xl p-4">
            {task.prompt.split('\n\n').map((para, i) => (
              <p key={i} className={`text-[13px] font-en text-ink leading-relaxed ${i > 0 ? 'mt-3' : ''} ${para.startsWith('Write') || para.startsWith('Give') || para.startsWith('Summarise') ? 'italic text-ink-soft' : ''}`}>
                {para}
              </p>
            ))}
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">構成ガイド</p>
            <div className="space-y-2">
              {task.structure.map((s, i) => (
                <div key={i} className="flex gap-3">
                  <span className="text-[11px] font-ui font-semibold text-ink shrink-0 w-32">{s.l}</span>
                  <span className="text-[11px] font-jp text-ink-faint">{s.d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Essay editor + Feedback */}
        <div className="lg:w-[55%] flex flex-col overflow-y-auto px-4 py-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint">Your Essay</p>
            <span className={`text-[12px] font-mono font-bold ${wc >= minWords ? 'text-success' : wc >= minWords * 0.8 ? 'text-yellow-600' : 'text-ink-faint'}`}>
              {wc} / {minWords}+ words
            </span>
          </div>

          <textarea
            value={essay}
            onChange={e => setEssay(e.target.value)}
            disabled={submitted}
            placeholder={`ここに解答を書いてください（最低${minWords}語）...`}
            className="flex-1 min-h-[300px] lg:min-h-[240px] w-full border border-border rounded-xl p-4 text-[13px] font-en text-ink leading-relaxed bg-surface resize-none focus:outline-none focus:border-border-strong disabled:bg-surface-alt disabled:text-ink-soft"
          />

          <div className="mt-4 flex gap-3">
            {!submitted ? (
              <>
                <button onClick={() => { setShowModel(m => !m); }}
                  className="flex-1 border border-border rounded-xl py-2.5 text-[13px] font-ui font-medium text-ink-soft hover:border-border-strong transition-colors"
                >
                  {showModel ? 'モデル解答を隠す' : 'モデル解答を見る'}
                </button>
                <button onClick={handleSubmit}
                  className="flex-1 bg-ink text-surface rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:bg-ink-soft transition-colors"
                >
                  提出 ({wc}語)
                </button>
              </>
            ) : (
              <button onClick={() => { setShowModel(m => !m); }}
                className="flex-1 border border-border rounded-xl py-2.5 text-[13px] font-ui font-medium text-ink-soft hover:border-border-strong transition-colors"
              >
                {showModel ? 'モデル解答を隠す' : 'モデル解答を見る'}
              </button>
            )}
          </div>

          {/* AI Feedback */}
          {submitted && (
            <div className="mt-5">
              {grading && (
                <div className="bg-surface border border-border rounded-2xl p-6 text-center">
                  <div className="inline-flex items-center gap-2 text-ink-soft">
                    <span className="animate-spin text-[18px]">◌</span>
                    <span className="text-[13px] font-ui">AI採点中...</span>
                  </div>
                  <p className="text-[11px] font-jp text-ink-faint mt-2">
                    4つの採点基準で評価しています（10〜20秒）
                  </p>
                </div>
              )}
              {gradeError && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
                  <p className="text-[13px] font-ui text-red-600">採点に失敗しました</p>
                  <p className="text-[11px] font-jp text-red-400 mt-1">ネットワーク接続を確認してください</p>
                </div>
              )}
              {authIssue && (
                <div className="bg-surface border border-border rounded-2xl p-5 text-center">
                  {authIssue === 'SIGN_IN' ? (
                    <>
                      <p className="text-[13px] font-jp text-ink">AI採点には Google ログインが必要です</p>
                      <button
                        onClick={() => signIn('google')}
                        className="mt-3 text-[12px] font-ui font-semibold text-surface bg-ink rounded-lg px-4 py-2 hover:bg-ink-soft transition-colors"
                      >
                        Googleでログイン
                      </button>
                    </>
                  ) : (
                    <p className="text-[13px] font-jp text-ink-soft">
                      AI採点はオーナー限定です。モデル解答と構成ガイドはそのまま使えます。
                    </p>
                  )}
                </div>
              )}
              {feedback && <WritingFeedbackPanel feedback={feedback} />}
            </div>
          )}

          {/* Model answer */}
          {showModel && (
            <div className="mt-6 bg-surface border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint">モデル解答</p>
                <span className="text-[11px] font-mono font-bold text-success bg-success/10 px-2 py-0.5 rounded-lg">Band {task.modelBand}</span>
              </div>
              <div className="space-y-3 mb-5">
                {task.modelAnswer.split('\n\n').map((para, i) => (
                  <p key={i} className="text-[13px] font-en text-ink leading-relaxed">{para}</p>
                ))}
              </div>
              <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">重要語彙</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {task.keyVocab.map(([en, ja]) => (
                  <div key={en} className="flex gap-2 items-baseline">
                    <span className="text-[12px] font-en font-semibold text-ink">{en}</span>
                    <span className="text-[11px] font-jp text-ink-faint">{ja}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
