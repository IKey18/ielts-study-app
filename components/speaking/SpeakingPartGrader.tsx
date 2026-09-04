'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import type { SpeakingFeedback, SpeakingHistoryEntry } from '@/types';
import { saveSpeakingEntry } from '@/lib/speakingHistory';

type AuthIssue = 'SIGN_IN' | 'NOT_ALLOWED';

interface QAPair { question: string; answer: string; }

interface Props {
  part:    1 | 2 | 3;
  qaPairs: QAPair[];
}

function bandColor(b: number) {
  if (b >= 7.5) return 'text-success';
  if (b >= 6.5) return 'text-blue-600';
  if (b >= 5.5) return 'text-yellow-600';
  return 'text-red-500';
}
function barWidth(b: number) {
  return `${Math.min(100, Math.max(0, Math.round(((b - 4) / 5) * 100)))}%`;
}
function barBg(b: number) {
  if (b >= 7.5) return 'bg-success';
  if (b >= 6.5) return 'bg-blue-500';
  if (b >= 5.5) return 'bg-yellow-500';
  return 'bg-red-400';
}

const CRITERIA = [
  { key: 'fc'  as const, label: 'Fluency & Coherence' },
  { key: 'lr'  as const, label: 'Lexical Resource' },
  { key: 'gra' as const, label: 'Grammatical Range' },
];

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
            <div className="mt-3 bg-surface border border-border rounded-xl p-4 text-center">
              {authIssue === 'SIGN_IN' ? (
                <>
                  <p className="text-[12px] font-jp text-ink">AI採点には Google ログインが必要です</p>
                  <button
                    onClick={() => signIn('google')}
                    className="mt-2 text-[12px] font-ui font-semibold text-surface bg-ink rounded-lg px-4 py-1.5 hover:bg-ink-soft transition-colors"
                  >
                    Googleでログイン
                  </button>
                </>
              ) : (
                <p className="text-[12px] font-jp text-ink-soft">
                  AI採点はオーナー限定です。練習・録音・モデル解答はそのまま使えます。
                </p>
              )}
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
          {/* Score */}
          <div className="bg-surface border border-border rounded-2xl p-4 flex items-center gap-4">
            <div className="text-center shrink-0">
              <p className={`text-[36px] font-mono font-bold leading-none ${bandColor(feedback.band)}`}>
                {feedback.band.toFixed(1)}
              </p>
              <p className="text-[10px] font-ui text-ink-faint mt-1">Overall Band</p>
            </div>
            <div className="flex-1 space-y-2">
              {CRITERIA.map(c => (
                <div key={c.key} className="flex items-center gap-2">
                  <span className="text-[10px] font-ui text-ink-faint w-[100px] shrink-0 truncate">{c.label}</span>
                  <div className="flex-1 h-2 bg-border rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${barBg(feedback[c.key])}`} style={{ width: barWidth(feedback[c.key]) }} />
                  </div>
                  <span className={`text-[11px] font-mono font-bold w-7 text-right ${bandColor(feedback[c.key])}`}>
                    {feedback[c.key].toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Focus */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-amber-700 mb-1">📌 最重要課題</p>
            <p className="text-[12px] font-jp text-amber-900 leading-relaxed">{feedback.focus}</p>
          </div>

          {/* Errors */}
          {feedback.errors?.length > 0 && (
            <div className="bg-surface border border-border rounded-xl p-3">
              <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">🔴 要修正</p>
              <div className="space-y-2.5">
                {feedback.errors.map((e, i) => (
                  <div key={i} className="border-l-2 border-red-300 pl-3">
                    <p className="text-[11px] font-en text-red-600 line-through">{e.original}</p>
                    <p className="text-[11px] font-en text-success font-medium mt-0.5">→ {e.correction}</p>
                    <p className="text-[10px] font-jp text-ink-soft mt-0.5">{e.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Vocab + Strengths */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface border border-border rounded-xl p-3">
              <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">💡 語彙</p>
              <div className="space-y-1.5">
                {feedback.vocab?.map((v, i) => (
                  <div key={i} className="flex items-center gap-1 text-[11px] flex-wrap">
                    <span className="font-en text-ink-soft bg-surface-alt px-1.5 py-0.5 rounded">{v.weak}</span>
                    <span className="text-ink-faint">→</span>
                    <span className="font-en font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{v.strong}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-surface border border-border rounded-xl p-3">
              <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">✅ よかった点</p>
              <p className="text-[11px] font-jp text-ink leading-relaxed">{feedback.strengths}</p>
            </div>
          </div>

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
