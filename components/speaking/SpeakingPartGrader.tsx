'use client';
import { useState } from 'react';
import type { SpeakingFeedback, SpeakingHistoryEntry } from '@/types';
import { saveSpeakingEntry } from '@/lib/speakingHistory';
import { GraderGate, type AuthIssue } from '@/components/auth/GraderGate';
import { SpeakingFeedbackPanel } from './SpeakingFeedbackPanel';

interface QAPair { question: string; answer: string; }

interface Props {
  part:    1 | 2 | 3;
  qaPairs: QAPair[];
}

export function SpeakingPartGrader({ part, qaPairs }: Props) {
  const [grading,  setGrading]  = useState(false);
  const [feedback, setFeedback] = useState<SpeakingFeedback | null>(null);
  const [error,    setError]    = useState<string | null>(null);
  const [authIssue, setAuthIssue] = useState<AuthIssue | null>(null);

  const filled = qaPairs.filter(qa => qa.answer.trim().length >= 5);
  const canGrade = filled.length > 0 && !grading;

  async function grade() {
    if (!canGrade) return;
    setGrading(true);
    setError(null);
    setAuthIssue(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/speaking/grade', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ part, qaPairs: filled }),
      });
      if (!res.ok) {
        const e = await res.json().catch(() => ({})) as { error?: string; code?: string };
        if (e.code === 'SIGN_IN' || e.code === 'NOT_ALLOWED') { setAuthIssue(e.code); return; }
        throw new Error(e.error || 'API error');
      }
      // The route enforces the schema server-side, so the body is the feedback itself.
      const fb = await res.json() as SpeakingFeedback;
      setFeedback(fb);
      // Save first answered question as representative entry
      const entry: SpeakingHistoryEntry = {
        id:       Date.now().toString(),
        date:     new Date().toISOString(),
        part,
        question: filled.map(qa => qa.question).join(' / '),
        answer:   filled.map(qa => qa.answer).join('\n---\n'),
        feedback: fb,
      };
      saveSpeakingEntry(entry);
    } catch (err) {
      setError(err instanceof Error ? err.message : '採点に失敗しました');
    } finally {
      setGrading(false);
    }
  }

  return (
    <div className="mt-6 border-t border-border pt-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[12px] font-ui font-bold text-ink">✨ AI採点</p>
        <span className="text-[11px] font-mono text-ink-faint">
          {filled.length}/{qaPairs.length} 問入力済み
        </span>
      </div>

      {!feedback ? (
        <>
          <button
            onClick={grade}
            disabled={!canGrade}
            className="w-full bg-ink text-surface rounded-xl py-3 text-[14px] font-ui font-semibold hover:bg-ink-soft disabled:opacity-40 transition-colors"
          >
            {grading
              ? '採点中...'
              : filled.length === 0
              ? '解答を入力してください'
              : `${filled.length}問をまとめてAI採点`}
          </button>

          {grading && (
            <div className="mt-3 bg-surface border border-border rounded-xl p-4 text-center">
              <span className="inline-flex items-center gap-2 text-ink-soft text-[13px] font-ui">
                <span className="animate-spin text-[18px]">◌</span>
                Claude が採点中...（15〜30秒）
              </span>
            </div>
          )}

          {authIssue && (
            <div className="mt-3">
              <GraderGate issue={authIssue} stillFree="練習・録音・モデル解答" />
            </div>
          )}

          {error && (
            <div className="mt-3 bg-red-50 border border-red-200 rounded-xl p-3 text-center">
              <p className="text-[12px] font-ui text-red-600">{error}</p>
              <button onClick={grade} className="mt-2 text-[11px] font-ui text-red-500 underline">
                再試行
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="space-y-3">
          <SpeakingFeedbackPanel feedback={feedback} />

          <button
            onClick={() => { setFeedback(null); setError(null); }}
            className="w-full border border-border rounded-xl py-2 text-[12px] font-ui text-ink-soft hover:border-border-strong transition-colors"
          >
            採点結果をリセット
          </button>
        </div>
      )}
    </div>
  );
}
