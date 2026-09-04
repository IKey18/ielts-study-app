'use client';
import { useState } from 'react';
import { FlashcardSession } from '@/components/vocabulary/FlashcardSession';
import { WordList } from '@/components/vocabulary/WordList';
import { WordDetail } from '@/components/vocabulary/WordDetail';
import { useVocabStore } from '@/hooks/useVocabStore';
import { Chip } from '@/components/ui';
import { todayStr } from '@/lib/scoring';
import type { VocabCard, Grade } from '@/types';

type View = 'list' | 'detail' | 'session';

export default function VocabularyPage() {
  const { cards, user, ready, gradeCard, undoLastGrade, queue } = useVocabStore();
  const [view, setView]         = useState<View>('list');
  const [selected, setSelected] = useState<VocabCard | null>(null);
  const [sessionQueue, setSessionQueue] = useState<VocabCard[]>([]);
  const [activeTab, setActiveTab] = useState<'list' | 'practice'>('list');

  if (!ready) return <div className="flex-1 flex items-center justify-center"><p className="text-ink-faint font-ui">Loading...</p></div>;

  function startSession() {
    const q = queue(user.dailyNewWords, 60);
    if (q.length === 0) return;
    setSessionQueue(q);
    setView('session');
  }

  function handleGrade(card: VocabCard, grade: Grade, correct: boolean) {
    gradeCard(card, grade, correct);
  }

  if (view === 'session') {
    return (
      <FlashcardSession
        queue={sessionQueue}
        srsMode={user.srsMode}
        onGrade={handleGrade}
        onUngrade={undoLastGrade}
        onExit={() => setView('list')}
      />
    );
  }

  if (view === 'detail' && selected) {
    return <WordDetail card={selected} onBack={() => setView('list')} />;
  }

  const dueCount = cards.filter(c => c.state !== 'mastered' && c.state !== 'new' &&
    c.due <= todayStr()).length;
  const newCount = Math.min(cards.filter(c => c.state === 'new').length, user.dailyNewWords);

  return (
    <div className="min-h-screen bg-bg">
      {/* Tab bar */}
      <div className="sticky top-0 bg-surface border-b border-border z-10 px-4 py-3 flex items-center justify-between">
        <div className="flex gap-2">
          <Chip active={activeTab === 'list'} onClick={() => setActiveTab('list')}>単語リスト</Chip>
          <Chip active={activeTab === 'practice'} onClick={() => setActiveTab('practice')}>練習</Chip>
        </div>
      </div>

      {activeTab === 'list' ? (
        <WordList
          cards={cards}
          onWordDetail={card => { setSelected(card); setView('detail'); }}
        />
      ) : (
        <div className="max-w-sm mx-auto px-4 py-8 text-center">
          <p className="text-[15px] font-ui font-semibold text-ink mb-1">
            今日のキュー: {dueCount + newCount} 問
          </p>
          <p className="text-[13px] font-jp text-ink-soft mb-8">復習 {dueCount} · 新規 {newCount}</p>
          <button
            onClick={startSession}
            disabled={dueCount + newCount === 0}
            className="w-full bg-ink text-surface rounded-xl py-3.5 text-[14px] font-ui font-semibold hover:bg-ink-soft transition-colors disabled:opacity-40"
          >
            {dueCount + newCount > 0 ? 'セッション開始' : '今日は完了！'}
          </button>
        </div>
      )}
    </div>
  );
}
