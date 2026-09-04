'use client';
import { useState, useEffect, useRef } from 'react';
import type { SpeakingCueCard } from '@/types';
import { useAudio } from '@/hooks/useAudio';
import { fmt } from '@/lib/scoring';
import { SpeakingPartGrader } from './SpeakingPartGrader';
import { VoiceRecorder } from './VoiceRecorder';

interface Props {
  card:   SpeakingCueCard;
  onBack: () => void;
}

type Phase = 'prep' | 'speaking' | 'review';

export function Part2Practice({ card, onBack }: Props) {
  const [phase,       setPhase]      = useState<Phase>('prep');
  const [prepSecs,    setPrepSecs]   = useState(60);
  const [speakSecs,   setSpeakSecs]  = useState(120);
  const [showAnswer,  setShowAnswer] = useState(false);
  const [answer,      setAnswer]     = useState('');
  const { play, stop, playing } = useAudio(0.9);
  const prepTimerRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startPrep() {
    prepTimerRef.current = setInterval(() => {
      setPrepSecs(s => {
        if (s <= 1) { clearInterval(prepTimerRef.current!); startSpeaking(); return 0; }
        return s - 1;
      });
    }, 1000);
  }

  function startSpeaking() {
    setPhase('speaking');
    speakTimerRef.current = setInterval(() => {
      setSpeakSecs(s => {
        if (s <= 1) { clearInterval(speakTimerRef.current!); setPhase('review'); return 0; }
        return s - 1;
      });
    }, 1000);
  }

  function stopAll() {
    clearInterval(prepTimerRef.current!);
    clearInterval(speakTimerRef.current!);
    stop();
  }

  useEffect(() => () => stopAll(), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button onClick={() => { stopAll(); onBack(); }} className="text-[13px] font-ui text-ink-faint hover:text-ink mb-6 flex items-center gap-1">
          ← Speaking
        </button>

        <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-4">
          Part 2 — {card.topicEn}
        </p>

        {/* Cue Card */}
        <div className="bg-surface border-2 border-border rounded-2xl p-6 mb-6 shadow-card">
          <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-3">Cue Card</p>
          <p className="text-[16px] font-en font-semibold text-ink mb-4 leading-snug">{card.title}</p>
          <p className="text-[12px] font-ui text-ink-faint mb-2">You should say:</p>
          <ul className="space-y-1.5">
            {card.points.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] font-en text-ink">
                <span className="text-ink-faint mt-0.5">•</span>{p}
              </li>
            ))}
          </ul>
        </div>

        {/* Vocab */}
        <div className="flex flex-wrap gap-2 mb-5">
          {card.vocab.map(([en, ja]) => (
            <span key={en} className="px-2 py-0.5 bg-surface border border-border rounded-full text-[11px] font-en text-ink" title={ja}>{en}</span>
          ))}
        </div>

        {/* Phase controls */}
        {phase === 'prep' && (
          <div className="bg-surface border border-border rounded-2xl p-5 mb-5 text-center">
            <p className="text-[12px] font-jp text-ink-faint mb-2">準備時間</p>
            <p className="text-[40px] font-mono font-bold text-ink mb-4">{fmt(prepSecs)}</p>
            <button onClick={startPrep}
              className="px-8 py-3 bg-cbt-blue text-white rounded-xl text-[14px] font-ui font-semibold hover:opacity-90 transition-opacity"
            >
              準備開始
            </button>
          </div>
        )}

        {phase === 'speaking' && (
          <div className="bg-cbt-head text-white rounded-2xl p-5 mb-5 text-center">
            <p className="text-[12px] text-white/70 mb-2">スピーキング中</p>
            <p className={`text-[40px] font-mono font-bold mb-4 ${speakSecs < 30 ? 'text-red-300' : 'text-white'}`}>{fmt(speakSecs)}</p>
            <button onClick={() => { stopAll(); setPhase('review'); }}
              className="px-8 py-3 bg-white/20 rounded-xl text-[14px] font-ui font-semibold hover:bg-white/30 transition-colors"
            >
              終了してレビューへ
            </button>
          </div>
        )}

        {phase === 'review' && (
          <div className="bg-surface border border-border rounded-2xl p-4 mb-5 text-center">
            <p className="text-[13px] font-ui text-success font-semibold">✓ スピーキング完了</p>
          </div>
        )}

        {/* Model answer */}
        {(phase === 'review' || phase === 'prep') && (
          <>
            <button onClick={() => setShowAnswer(a => !a)}
              className="w-full flex items-center justify-between px-4 py-3 bg-surface border border-border rounded-xl text-[13px] font-ui text-ink-soft hover:border-border-strong transition-colors mb-4"
            >
              <span>モデル解答を{showAnswer ? '隠す' : '見る'}</span>
              <span>{showAnswer ? '▲' : '▼'}</span>
            </button>

            {showAnswer && card.answers.map((ans, i) => (
              <div key={i} className="bg-surface border border-border rounded-xl p-4 mb-3">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] font-ui font-bold uppercase text-ink-faint">Model Answer</span>
                  <button onClick={() => play(ans)} className="px-2 py-0.5 bg-cbt-blue text-white rounded text-[10px] font-ui hover:opacity-90">▶</button>
                  {playing && <button onClick={stop} className="px-2 py-0.5 bg-danger text-white rounded text-[10px] font-ui hover:opacity-90">■</button>}
                </div>
                {ans.split('\n\n').map((para, j) => (
                  <p key={j} className={`text-[13px] font-en text-ink leading-relaxed ${j > 0 ? 'mt-3' : ''}`}>{para}</p>
                ))}
              </div>
            ))}
          </>
        )}

        {/* Answer: recorder + textarea — after speaking */}
        {phase === 'review' && (
          <div className="mb-4 space-y-2">
            <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint">
              あなたの解答
            </p>
            <VoiceRecorder
              onChange={text => { if (text) setAnswer(text); }}
              maxSecs={120}
            />
            <textarea
              value={answer}
              onChange={e => setAnswer(e.target.value)}
              placeholder="録音後に自動入力、または直接入力..."
              rows={5}
              className="w-full border border-border rounded-xl p-3 text-[13px] font-en text-ink leading-relaxed bg-surface resize-none focus:outline-none focus:border-border-strong transition-colors"
            />
          </div>
        )}

        {phase === 'review' && answer.trim().length >= 5 && (
          <SpeakingPartGrader part={2} qaPairs={[{ question: card.title, answer }]} />
        )}

        {phase === 'review' && (
          <button onClick={() => { stopAll(); setPhase('prep'); setPrepSecs(60); setSpeakSecs(120); setShowAnswer(false); setAnswer(''); }}
            className="w-full mt-2 border border-border rounded-xl py-2.5 text-[13px] font-ui text-ink-soft hover:border-border-strong transition-colors"
          >
            もう一度
          </button>
        )}
      </div>
    </div>
  );
}
