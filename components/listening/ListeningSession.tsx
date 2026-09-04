'use client';
import { useState, useEffect } from 'react';
import type { ListeningSection } from '@/types';
import { fmt } from '@/lib/scoring';
import { useAudio } from '@/hooks/useAudio';
import { useCountdown, useElapsed } from '@/hooks/useCountdown';
import { ListeningQuestionPanel } from './ListeningQuestionPanel';

interface Props {
  section:    ListeningSection;
  onComplete: (answers: Record<number, string>, elapsedSecs: number) => void;
  onExit:     () => void;
  sharedRemaining?: number;
}

export function ListeningSession({ section, onComplete, onExit, sharedRemaining }: Props) {
  const [answers,    setAnswers]    = useState<Record<number, string>>({});
  const [scriptOpen, setScriptOpen] = useState(false);
  const [tab,        setTab]        = useState<'audio' | 'questions'>('audio');
  const { playScript, stop, playing } = useAudio(0.9);
  const elapsed = useElapsed();

  function handleSubmit() {
    stop();
    onComplete(answers, elapsed());
  }

  const ownRemaining = useCountdown(section.timeLimit, handleSubmit, sharedRemaining === undefined);
  const remaining    = sharedRemaining ?? ownRemaining;

  // Stop any in-flight speech when this screen goes away
  useEffect(() => stop, [stop]);

  // Count answerable question IDs
  const allIds = section.questionGroups.flatMap(g => {
    if (g.type === 'form_completion') return g.fields.filter(f => f.id !== undefined).map(f => f.id!);
    return g.questions.map(q => q.id);
  });
  const answered = allIds.filter(id => answers[id]);

  // Format script with speaker highlighting
  const scriptLines = section.script.trim().split('\n');

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* CBT Header */}
      <div className="sticky top-0 bg-cbt-head text-white z-20 px-4 py-3 flex items-center gap-3">
        <button onClick={() => { stop(); onExit(); }} className="text-white/70 hover:text-white text-[13px] font-ui transition-colors shrink-0">
          ← 終了
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-ui font-semibold truncate">{section.title}</p>
          <p className="text-[10px] text-white/60 truncate">{section.context}</p>
        </div>
        <div className={`font-mono text-[15px] font-bold shrink-0 ${remaining < 120 ? 'text-red-300' : remaining < 300 ? 'text-yellow-300' : 'text-white/80'}`}>
          {fmt(remaining)}
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="lg:hidden flex border-b border-border bg-surface sticky top-[52px] z-10">
        {(['audio', 'questions'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-[12px] font-ui font-medium transition-colors
              ${tab === t ? 'text-ink border-b-2 border-ink' : 'text-ink-faint'}`}
          >
            {t === 'audio' ? 'スクリプト' : '設問'}
          </button>
        ))}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Audio / Script panel */}
        <div className={`${tab === 'audio' ? 'block' : 'hidden'} lg:block lg:w-[45%] overflow-y-auto px-4 py-6 border-r border-border`}>
          {/* TTS controls */}
          <div className="bg-surface-alt rounded-2xl p-4 mb-4">
            <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-3">
              音声（TTS）
            </p>
            <p className="text-[11px] font-jp text-ink-faint mb-3 leading-relaxed">
              ※ 本番では音声が流れます。ここでは Web Speech API（TTS）で再生できます。
            </p>
            <div className="flex gap-2">
              {!playing ? (
                <button
                  onClick={() => playScript(section.script)}
                  className="flex-1 bg-cbt-blue text-white rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:opacity-90 transition-opacity"
                >
                  ▶ 音声再生
                </button>
              ) : (
                <button
                  onClick={stop}
                  className="flex-1 bg-danger text-white rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:opacity-90 transition-opacity"
                >
                  ■ 停止
                </button>
              )}
            </div>
          </div>

          {/* Script toggle */}
          <button
            onClick={() => setScriptOpen(o => !o)}
            className="w-full flex items-center justify-between px-4 py-2.5 bg-surface border border-border rounded-xl text-[12px] font-ui text-ink-soft hover:border-border-strong transition-colors mb-3"
          >
            <span>スクリプトを{scriptOpen ? '隠す' : '見る'}</span>
            <span>{scriptOpen ? '▲' : '▼'}</span>
          </button>

          {scriptOpen && (
            <div className="bg-surface border border-border rounded-xl p-4 space-y-2">
              {scriptLines.map((line, i) => {
                const colonIdx = line.indexOf(':');
                if (colonIdx > 0 && colonIdx < 20) {
                  const speaker = line.slice(0, colonIdx);
                  const text    = line.slice(colonIdx + 1).trim();
                  return (
                    <div key={i}>
                      <span className="text-[10px] font-ui font-bold text-ink-faint uppercase">{speaker}: </span>
                      <span className="text-[12px] font-en text-ink leading-relaxed">{text}</span>
                    </div>
                  );
                }
                return <p key={i} className="text-[12px] font-en text-ink leading-relaxed">{line}</p>;
              })}
            </div>
          )}
        </div>

        {/* Questions panel */}
        <div className={`${tab === 'questions' ? 'block' : 'hidden'} lg:block lg:w-[55%] overflow-y-auto px-4 py-6`}>
          <ListeningQuestionPanel
            groups={section.questionGroups}
            answers={answers}
            onChange={(id, val) => setAnswers(prev => ({ ...prev, [id]: val }))}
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
