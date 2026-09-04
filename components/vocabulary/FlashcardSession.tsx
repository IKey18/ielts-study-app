'use client';
import { useState, useCallback, useEffect } from 'react';
import type { VocabCard, Grade } from '@/types';
import { Btn } from '@/components/ui';
import { useAudio } from '@/hooks/useAudio';
import { useLatest } from '@/hooks/useLatest';
import { useElapsed } from '@/hooks/useCountdown';

interface Props {
  queue:   VocabCard[];
  srsMode: 'simple' | 'anki';
  onGrade: (card: VocabCard, grade: Grade, correct: boolean) => void;
  /** Reverses the previous grade when the user steps back to re-answer. */
  onUngrade?: () => void;
  onExit:  () => void;
}

export function FlashcardSession({ queue, srsMode, onGrade, onUngrade, onExit }: Props) {
  const [idx,     setIdx]     = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [done,    setDone]    = useState(false);
  const [results, setResults] = useState<{ correct: boolean }[]>([]);
  // Track per-session graded card IDs to prevent double-grading after going back
  const [gradedIds, setGradedIds] = useState<Set<number>>(new Set());
  const elapsedSecs           = useElapsed();
  const { speakWord }         = useAudio();

  const card = queue[idx];
  const alreadyGraded = card ? gradedIds.has(card.id) : false;

  // 自動発音 — idx が変わるたびに実行
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (card) speakWord(card.word); }, [idx]);

  // grade / prevCard を先に定義してから keydown useEffect で参照する
  const grade = useCallback((g: Grade) => {
    if (alreadyGraded) return;   // guard against double-grading
    const correct = g === 'good' || g === 'easy';
    onGrade(card, g, correct);
    setResults(p => [...p, { correct }]);
    setGradedIds(prev => {
      const next = new Set(prev);
      next.add(card.id);
      return next;
    });
    if (idx + 1 >= queue.length) {
      setDone(true);
    } else {
      setIdx(i => i + 1);
      setFlipped(false);
    }
  }, [card, idx, queue.length, onGrade, alreadyGraded]);

  // 採点済みカードを次へ進める（再採点しない）
  const advance = useCallback(() => {
    if (idx + 1 >= queue.length) {
      setDone(true);
    } else {
      setIdx(i => i + 1);
      setFlipped(false);
    }
  }, [idx, queue.length]);

  const prevCard = useCallback(() => {
    if (idx === 0) return;
    const prevId = queue[idx - 1].id;
    // Roll the SRS schedule and daily counters back, so re-answering the card
    // replaces the previous grade instead of counting as a second review.
    if (gradedIds.has(prevId)) onUngrade?.();
    setGradedIds(prev => { const next = new Set(prev); next.delete(prevId); return next; });
    setResults(r => r.slice(0, -1));
    setIdx(i => i - 1);
    setFlipped(false);
  }, [idx, queue, gradedIds, onUngrade]);

  // flipped の最新値を ref で持つ（keydown クロージャが古い値を見ないように）
  const flippedRef = useLatest(flipped);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (done) return;
      const f = flippedRef.current;
      if (!f) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'ArrowDown') {
          e.preventDefault();
          setFlipped(true);
        } else if (e.code === 'ArrowLeft' && idx > 0) {
          e.preventDefault();
          prevCard();
        }
      } else {
        if (e.code === 'Space' || e.code === 'ArrowUp') {
          e.preventDefault();
          setFlipped(false);
          return;
        }
        // Already-graded card: only allow advancing, not re-grading
        if (alreadyGraded) {
          if (e.code === 'ArrowRight' || e.code === 'Enter') { e.preventDefault(); advance(); }
          return;
        }
        if (srsMode === 'simple') {
          if (e.code === 'ArrowLeft'  || e.key === 'x' || e.key === 'X') { e.preventDefault(); grade('again'); }
          if (e.code === 'ArrowRight' || e.key === 'z' || e.key === 'Z') { e.preventDefault(); grade('good'); }
        } else {
          if (e.key === '1') { e.preventDefault(); grade('again'); }
          if (e.key === '2') { e.preventDefault(); grade('hard'); }
          if (e.key === '3') { e.preventDefault(); grade('good'); }
          if (e.key === '4') { e.preventDefault(); grade('easy'); }
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [done, srsMode, grade, prevCard, advance, alreadyGraded, idx, flippedRef]);

  if (done || queue.length === 0) {
    const elapsed = elapsedSecs();
    const correct = results.filter(r => r.correct).length;
    const m = Math.floor(elapsed / 60), s = elapsed % 60;
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm text-center">
          <div className="text-5xl mb-6">✓</div>
          <h2 className="text-2xl font-ui font-bold text-ink mb-2">セッション完了</h2>
          <p className="text-ink-soft font-jp mb-8">お疲れ様でした</p>
          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              [`${correct}/${results.length}`, '正解'],
              [`${Math.round((correct/Math.max(results.length,1))*100)}%`, '正答率'],
              [`${m}:${String(s).padStart(2,'0')}`, '時間'],
            ].map(([val, label]) => (
              <div key={label} className="bg-surface border border-border rounded-xl p-4">
                <p className="font-mono font-bold text-xl text-ink">{val}</p>
                <p className="text-[11px] font-jp text-ink-faint mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <Btn variant="ghost" size="lg" onClick={onExit} className="w-full">
            ホームへ戻る
          </Btn>
        </div>
      </div>
    );
  }

  const progress = idx / queue.length;

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-surface">
        <button onClick={onExit} className="text-ink-faint hover:text-ink transition-colors text-[13px] font-ui">
          ← 終了
        </button>
        <div className="flex-1 mx-3">
          <div className="h-1 bg-border rounded-full overflow-hidden">
            <div className="h-full bg-ink rounded-full transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        </div>
        <span className="text-[12px] font-mono text-ink-faint">{idx+1}/{queue.length}</span>
      </div>

      {/* Card area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-sm">
          {/* State badge + controls */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-ui font-bold uppercase tracking-wider
                ${card.state === 'new' ? 'bg-border text-ink-faint' : card.state === 'learning' ? 'bg-warm/20 text-warm' : 'bg-success/10 text-success'}`}>
                {card.state === 'new' ? 'New' : card.state === 'learning' ? 'Learning' : 'Review'}
              </span>
              {idx > 0 && (
                <button onClick={prevCard} className="text-[12px] font-ui text-ink-faint hover:text-ink transition-colors px-2 py-1">
                  ← 前へ
                </button>
              )}
            </div>
            <button onClick={() => speakWord(card.word)} className="text-[12px] font-ui text-ink-faint hover:text-ink transition-colors px-2 py-1">
              🔊 発音
            </button>
          </div>

          {/* key={idx} でカード切り替え時にアニメをリセット */}
          <div
            key={idx}
            className="card-3d w-full cursor-pointer"
            style={{ height: 280 }}
            onClick={() => setFlipped(f => !f)}
          >
            <div className={`card-inner w-full h-full relative ${flipped ? 'flipped' : ''}`}>
              {/* Front */}
              <div className="card-face bg-surface border-2 border-border rounded-2xl flex flex-col items-center justify-center p-6 shadow-pop">
                <p className="text-[28px] font-en font-bold text-ink mb-2 text-center">{card.word}</p>
                {card.ipa && <p className="text-[14px] font-mono text-ink-faint">{card.ipa}</p>}
                {card.pos && <p className="text-[11px] font-ui text-ink-faint mt-1">{card.pos}</p>}
                <p className="text-[12px] font-jp text-ink-faint mt-6">タップ / Space で答えを見る</p>
              </div>
              {/* Back */}
              <div className="card-face back bg-surface border-2 border-border rounded-2xl flex flex-col p-6 shadow-pop overflow-y-auto">
                <p className="text-[13px] font-en font-semibold text-ink-soft mb-1">{card.word}</p>
                <p className="text-[22px] font-jp font-bold text-ink mb-3">{card.meaning}</p>
                {card.synonyms.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {[...new Set(card.synonyms)].map((s, i) => (
                      <span key={`${s}-${i}`} className="px-2 py-0.5 bg-surface-alt text-ink-soft text-[11px] font-en rounded-full border border-border">{s}</span>
                    ))}
                  </div>
                )}
                {card.example && (
                  <div className="mt-auto pt-3 border-t border-border">
                    <p className="text-[12px] font-en text-ink leading-relaxed">{card.example}</p>
                    {card.example_ja && <p className="text-[11px] font-jp text-ink-faint mt-1">{card.example_ja}</p>}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Grade buttons (or "Next" if this card was already graded in this session) */}
          {flipped && (
            <div className="mt-6">
              {alreadyGraded ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-jp text-ink-faint text-center">採点済み（再採点はできません）</p>
                  <Btn variant="primary" size="lg" onClick={advance} className="w-full">
                    次へ進む →
                  </Btn>
                </div>
              ) : srsMode === 'simple' ? (
                <div className="grid grid-cols-2 gap-3">
                  <Btn variant="danger" size="lg" onClick={() => grade('again')} className="w-full flex-col py-3">
                    <span className="text-[18px]">✗</span>
                    <span className="text-[11px] mt-0.5">もう一回</span>
                    <span className="text-[9px] mt-0.5 opacity-50">← / X</span>
                  </Btn>
                  <Btn variant="success" size="lg" onClick={() => grade('good')} className="w-full flex-col py-3">
                    <span className="text-[18px]">✓</span>
                    <span className="text-[11px] mt-0.5">覚えた</span>
                    <span className="text-[9px] mt-0.5 opacity-50">→ / Z</span>
                  </Btn>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {([
                    ['again', '✗', 'もう一回', 'danger',  '1'],
                    ['hard',  '△', '難しい',   'ghost',   '2'],
                    ['good',  '○', '覚えた',   'ghost',   '3'],
                    ['easy',  '★', '簡単',     'success', '4'],
                  ] as [Grade, string, string, string, string][]).map(([g, icon, label, v, key]) => (
                    <Btn key={g} variant={v as 'danger'|'ghost'|'success'} size="sm"
                      onClick={() => grade(g)} className="flex-col py-2.5 w-full">
                      <span className="text-[16px]">{icon}</span>
                      <span className="text-[10px] mt-0.5">{label}</span>
                      <span className="text-[9px] mt-0.5 opacity-50">{key}</span>
                    </Btn>
                  ))}
                </div>
              )}
            </div>
          )}

          {!flipped && (
            <div className="mt-6 text-center">
              <Btn variant="ghost" size="md" onClick={() => setFlipped(true)}>
                答えを見る
              </Btn>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
