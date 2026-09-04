'use client';
import { useState } from 'react';
import type { SpeakingTopic } from '@/types';
import { useAudio } from '@/hooks/useAudio';
import { SpeakingPartGrader } from './SpeakingPartGrader';
import { VoiceRecorder } from './VoiceRecorder';

interface Props {
  topic:  SpeakingTopic;
  onBack: () => void;
}

export function Part1Practice({ topic, onBack }: Props) {
  const [qIdx,       setQIdx]       = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [answers,    setAnswers]    = useState<string[]>(() => Array(topic.questions.length).fill(''));
  const { play, stop, playing } = useAudio(0.9);

  const q = topic.questions[qIdx];

  function next() { stop(); setShowAnswer(false); setQIdx(i => Math.min(i + 1, topic.questions.length - 1)); }
  function prev() { stop(); setShowAnswer(false); setQIdx(i => Math.max(i - 1, 0)); }

  function setAnswer(val: string) {
    setAnswers(prev => { const next = [...prev]; next[qIdx] = val; return next; });
  }

  const qaPairs = topic.questions.map((q, i) => ({ question: q.q, answer: answers[i] }));
  const filledCount = answers.filter(a => a.trim().length >= 5).length;

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button onClick={onBack} className="text-[13px] font-ui text-ink-faint hover:text-ink mb-6 flex items-center gap-1">
          ← Speaking
        </button>

        <div className="mb-2 flex items-center justify-between">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint">
            Part 1 — {topic.topicEn}
          </p>
          <span className="text-[11px] font-mono text-ink-faint">{qIdx + 1}/{topic.questions.length}</span>
        </div>

        {/* Vocab chips */}
        <div className="flex flex-wrap gap-2 mb-5">
          {topic.vocab.map(([en, ja]) => (
            <span key={en} className="px-2 py-0.5 bg-surface border border-border rounded-full text-[11px] font-en text-ink" title={ja}>{en}</span>
          ))}
        </div>

        {/* Question card */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-4 shadow-card">
          <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-3">Question</p>
          <p className="text-[17px] font-en font-semibold text-ink leading-snug">{q.q}</p>
          <div className="mt-4 flex gap-2">
            {!playing
              ? <button onClick={() => play(q.q)} className="px-3 py-1.5 bg-cbt-blue text-white rounded-lg text-[12px] font-ui font-medium hover:opacity-90">▶ 読み上げ</button>
              : <button onClick={stop} className="px-3 py-1.5 bg-danger text-white rounded-lg text-[12px] font-ui font-medium hover:opacity-90">■ 停止</button>
            }
          </div>
        </div>

        {/* Answer: recorder + textarea */}
        <div className="mb-4 space-y-2">
          <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint">
            あなたの解答
          </p>
          <VoiceRecorder
            onChange={text => { if (text) setAnswer(text); }}
            maxSecs={60}
          />
          <textarea
            value={answers[qIdx]}
            onChange={e => setAnswer(e.target.value)}
            placeholder="録音後に自動入力、または直接入力..."
            rows={3}
            className="w-full border border-border rounded-xl p-3 text-[13px] font-en text-ink leading-relaxed bg-surface resize-none focus:outline-none focus:border-border-strong transition-colors"
          />
        </div>

        {/* Model answers */}
        <button onClick={() => setShowAnswer(a => !a)}
          className="w-full flex items-center justify-between px-4 py-3 bg-surface border border-border rounded-xl text-[13px] font-ui text-ink-soft hover:border-border-strong transition-colors mb-3"
        >
          <span>モデル解答を{showAnswer ? '隠す' : '見る'}</span>
          <span>{showAnswer ? '▲' : '▼'}</span>
        </button>

        {showAnswer && q.answers.map((ans, i) => (
          <div key={i} className="bg-surface border border-border rounded-xl p-4 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-ui font-bold uppercase text-ink-faint">Answer {q.answers.length > 1 ? i + 1 : ''}</span>
              <button onClick={() => play(ans)} className="px-2 py-0.5 bg-cbt-blue text-white rounded text-[10px] font-ui hover:opacity-90">▶</button>
            </div>
            <p className="text-[13px] font-en text-ink leading-relaxed">{ans}</p>
          </div>
        ))}

        {/* Navigation */}
        <div className="flex gap-3 mt-4">
          <button onClick={prev} disabled={qIdx === 0}
            className="flex-1 py-2.5 border border-border rounded-xl text-[13px] font-ui text-ink-soft disabled:opacity-30 hover:border-border-strong transition-colors">
            ← 前の問題
          </button>
          <button onClick={next} disabled={qIdx === topic.questions.length - 1}
            className="flex-1 py-2.5 bg-ink text-surface rounded-xl text-[13px] font-ui font-semibold disabled:opacity-30 hover:bg-ink-soft transition-colors">
            次の問題 →
          </button>
        </div>

        {/* Grades every answered question in one request; hidden until there is something to grade */}
        {filledCount > 0 && (
          <SpeakingPartGrader part={1} qaPairs={qaPairs} />
        )}
      </div>
    </div>
  );
}
