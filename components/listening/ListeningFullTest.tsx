'use client';
import { useState, useEffect } from 'react';
import type { ListeningSection } from '@/types';
import { useAudio } from '@/hooks/useAudio';
import { useCountdown, useElapsed } from '@/hooks/useCountdown';
import { checkAnswer } from '@/lib/checkAnswer';
import { estimateBand, fmt, todayStr } from '@/lib/scoring';
import { getTotalQuestions } from '@/data/listening';
import { saveSkillScore } from '@/lib/skillScores';
import { ListeningQuestionPanel } from './ListeningQuestionPanel';
import { Btn } from '@/components/ui';

interface Props {
  sections: ListeningSection[];
  onExit:   () => void;
}

const TOTAL_SECS = 40 * 60;

function countSection(sec: ListeningSection, answers: Record<number, string>) {
  let correct = 0, total = 0;
  for (const g of sec.questionGroups) {
    if (g.type === 'form_completion') {
      for (const f of g.fields) {
        if (f.id === undefined || !f.answer) continue;
        total++;
        if (checkAnswer(answers[f.id] ?? '', f.answer)) correct++;
      }
    } else {
      for (const q of g.questions) {
        total++;
        if (checkAnswer(answers[q.id] ?? '', q.answer)) correct++;
      }
    }
  }
  return { correct, total };
}

export function ListeningFullTest({ sections, onExit }: Props) {
  const [sectionIdx, setSectionIdx] = useState(0);
  const [tab,        setTab]        = useState<'audio' | 'questions'>('audio');
  const [allAnswers, setAllAnswers] = useState<Record<number, Record<number, string>>>({});
  const [scriptOpen, setScriptOpen] = useState(false);
  // Set once on submit — holds the elapsed seconds shown on the result screen.
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const { playScript, stop, playing } = useAudio(0.9);
  const elapsed = useElapsed();

  const section = sections[sectionIdx];
  const answers = allAnswers[section.id] ?? {};

  function handleAnswer(id: number, val: string) {
    setAllAnswers(prev => ({
      ...prev,
      [section.id]: { ...(prev[section.id] ?? {}), [id]: val },
    }));
  }

  function handleSubmit() {
    stop();
    // Aggregate score and save
    const totals = sections.map(s => countSection(s, allAnswers[s.id] ?? {}));
    const gc = totals.reduce((s, t) => s + t.correct, 0);
    const gt = totals.reduce((s, t) => s + t.total, 0);
    saveSkillScore({ skill: 'listening', date: todayStr(), correct: gc, total: gt, band: estimateBand(gc, gt), testType: 'fulltest' });
    setFinishedAt(elapsed());
  }

  const remaining = useCountdown(TOTAL_SECS, handleSubmit, finishedAt === null);

  // Stop any in-flight speech when this screen goes away
  useEffect(() => stop, [stop]);

  const allIds = section.questionGroups.flatMap(g => {
    if (g.type === 'form_completion') return g.fields.filter(f => f.id !== undefined).map(f => f.id!);
    return g.questions.map(q => q.id);
  });
  const answered = allIds.filter(id => answers[id]);
  const scriptLines = section.script.trim().split('\n');

  if (finishedAt !== null) {
    return (
      <ListeningFullTestResultView
        sections={sections}
        allAnswers={allAnswers}
        elapsedSecs={finishedAt}
        onExit={onExit}
      />
    );
  }

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* CBT Header */}
      <div className="sticky top-0 bg-cbt-head text-white z-20 px-4 py-3 flex items-center gap-3">
        <button onClick={() => { stop(); onExit(); }} className="text-white/70 hover:text-white text-[13px] font-ui transition-colors shrink-0">← 中断</button>
        <div className="flex gap-1 flex-1 overflow-x-auto">
          {sections.map((s, i) => {
            const pAnswers = allAnswers[s.id] ?? {};
            const pTotal = getTotalQuestions(s);
            const pDone  = Object.values(pAnswers).filter(v => v && v.length > 0).length;
            return (
              <button key={s.id} onClick={() => { stop(); setSectionIdx(i); setScriptOpen(false); setTab('audio'); }}
                className={`px-3 py-1 rounded text-[11px] font-ui font-medium whitespace-nowrap transition-colors
                  ${i === sectionIdx ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white'}`}
              >
                S{i + 1} {pDone}/{pTotal}
              </button>
            );
          })}
        </div>
        <div className={`font-mono text-[15px] font-bold shrink-0 ${remaining < 180 ? 'text-red-300' : remaining < 600 ? 'text-yellow-300' : 'text-white/80'}`}>
          {fmt(remaining)}
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="lg:hidden flex border-b border-border bg-surface sticky top-[52px] z-10">
        {(['audio', 'questions'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-[12px] font-ui font-medium transition-colors ${tab === t ? 'text-ink border-b-2 border-ink' : 'text-ink-faint'}`}
          >
            {t === 'audio' ? 'スクリプト' : '設問'}
          </button>
        ))}
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Audio panel */}
        <div className={`${tab === 'audio' ? 'block' : 'hidden'} lg:block lg:w-[45%] overflow-y-auto px-4 py-6 border-r border-border`}>
          <p className="text-[11px] font-ui text-ink-faint mb-3 leading-relaxed truncate">{section.context}</p>
          <div className="bg-surface-alt rounded-2xl p-4 mb-4">
            <p className="text-[11px] font-ui font-bold text-ink-faint uppercase tracking-wide mb-2">TTS 音声</p>
            <div className="flex gap-2">
              {!playing
                ? <button onClick={() => playScript(section.script)} className="flex-1 bg-cbt-blue text-white rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:opacity-90 transition-opacity">▶ 再生</button>
                : <button onClick={stop} className="flex-1 bg-danger text-white rounded-xl py-2.5 text-[13px] font-ui font-semibold hover:opacity-90 transition-opacity">■ 停止</button>
              }
            </div>
          </div>
          <button onClick={() => setScriptOpen(o => !o)} className="w-full flex items-center justify-between px-4 py-2.5 bg-surface border border-border rounded-xl text-[12px] font-ui text-ink-soft hover:border-border-strong transition-colors mb-3">
            <span>スクリプト {scriptOpen ? '▲' : '▼'}</span>
          </button>
          {scriptOpen && (
            <div className="bg-surface border border-border rounded-xl p-4 space-y-2">
              {scriptLines.map((line, i) => {
                const colonIdx = line.indexOf(':');
                if (colonIdx > 0 && colonIdx < 20) {
                  return (
                    <div key={i}>
                      <span className="text-[10px] font-ui font-bold text-ink-faint uppercase">{line.slice(0, colonIdx)}: </span>
                      <span className="text-[12px] font-en text-ink leading-relaxed">{line.slice(colonIdx + 1).trim()}</span>
                    </div>
                  );
                }
                return <p key={i} className="text-[12px] font-en text-ink leading-relaxed">{line}</p>;
              })}
            </div>
          )}
        </div>

        {/* Questions */}
        <div className={`${tab === 'questions' ? 'block' : 'hidden'} lg:block lg:w-[55%] overflow-y-auto px-4 py-6`}>
          <ListeningQuestionPanel groups={section.questionGroups} answers={answers} onChange={handleAnswer} />
          <div className="mt-8 space-y-3 pt-4 border-t border-border">
            {sectionIdx < sections.length - 1 ? (
              <button onClick={() => { stop(); setSectionIdx(i => i + 1); setScriptOpen(false); setTab('audio'); }}
                className="w-full bg-cbt-blue text-white rounded-xl py-3 text-[14px] font-ui font-semibold hover:opacity-90 transition-opacity"
              >
                次のセクションへ →
              </button>
            ) : (
              <button onClick={handleSubmit} className="w-full bg-ink text-surface rounded-xl py-3 text-[14px] font-ui font-semibold hover:bg-ink-soft transition-colors">
                テスト提出 ({answered.length}/{allIds.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Rich result view (per-section breakdown + expandable review) ── */
interface ResultProps {
  sections:    ListeningSection[];
  allAnswers:  Record<number, Record<number, string>>;
  elapsedSecs: number;
  onExit:      () => void;
}

function ListeningFullTestResultView({ sections, allAnswers, elapsedSecs, onExit }: ResultProps) {
  const [reviewIdx, setReviewIdx] = useState<number | null>(null);

  const totals = sections.map(s => countSection(s, allAnswers[s.id] ?? {}));
  const grandCorrect = totals.reduce((s, t) => s + t.correct, 0);
  const grandTotal   = totals.reduce((s, t) => s + t.total, 0);
  const pct  = grandTotal > 0 ? Math.round((grandCorrect / grandTotal) * 100) : 0;
  const band = estimateBand(grandCorrect, grandTotal);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button onClick={onExit} className="text-[13px] font-ui text-ink-faint hover:text-ink mb-6 flex items-center gap-1">
          ← 演習選択へ
        </button>

        {/* Overall score */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-4 shadow-card">
          <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-1">
            Listening Full Test 結果
          </p>
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="text-center">
              <p className="text-[32px] font-mono font-bold text-ink">{grandCorrect}<span className="text-[18px] text-ink-faint">/{grandTotal}</span></p>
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
          <p className="text-center text-[12px] font-mono text-ink-faint mt-4">解答時間 {fmt(elapsedSecs)}</p>
        </div>

        {/* Per-section breakdown */}
        <div className="space-y-2 mb-6">
          {sections.map((s, i) => {
            const { correct, total } = totals[i];
            const pctSec = total > 0 ? Math.round((correct / total) * 100) : 0;
            const tone = pctSec >= 75 ? 'text-success' : pctSec >= 50 ? 'text-warm' : 'text-danger';
            return (
              <div key={s.id} className="bg-surface border border-border rounded-xl px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-[13px] font-ui font-semibold text-ink">Section {i + 1}: {s.title}</p>
                    <p className="text-[11px] font-ui text-ink-faint truncate">{s.context}</p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className={`text-[16px] font-mono font-bold ${tone}`}>{correct}/{total}</p>
                    <button
                      onClick={() => setReviewIdx(reviewIdx === i ? null : i)}
                      className="text-[10px] font-ui text-ink-faint hover:text-ink transition-colors"
                    >
                      {reviewIdx === i ? '閉じる' : 'レビュー'}
                    </button>
                  </div>
                </div>
                {reviewIdx === i && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <ListeningQuestionPanel
                      groups={s.questionGroups}
                      answers={allAnswers[s.id] ?? {}}
                      onChange={() => {}}
                      submitted
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <Btn variant="primary" size="lg" onClick={onExit} className="w-full">演習選択へ</Btn>
      </div>
    </div>
  );
}
