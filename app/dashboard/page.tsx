'use client';
import { useState } from 'react';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { FlashcardSession } from '@/components/vocabulary/FlashcardSession';
import { useVocabStore } from '@/hooks/useVocabStore';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { writingBand as bandOf } from '@/lib/skillScores';
import { KEYS } from '@/lib/storage';
import type {
  VocabCard, Grade, SkillScoreStore, WritingHistoryEntry, SpeakingHistoryEntry,
} from '@/types';

const EMPTY_SCORES: SkillScoreStore    = { reading: [], listening: [] };
const EMPTY_WRITING: WritingHistoryEntry[]  = [];
const EMPTY_SPEAKING: SpeakingHistoryEntry[] = [];

export default function DashboardPage() {
  const { cards, user, ready, gradeCard, undoLastGrade, queue, bandScore } = useVocabStore();
  const [inSession,    setInSession]    = useState(false);
  const [sessionQueue, setSessionQueue] = useState<VocabCard[]>([]);

  const [skillScores]     = useLocalStorage<SkillScoreStore>(KEYS.skillScores, EMPTY_SCORES);
  const [writingHistory]  = useLocalStorage<WritingHistoryEntry[]>(KEYS.writingHistory, EMPTY_WRITING);
  const [speakingHistory] = useLocalStorage<SpeakingHistoryEntry[]>(KEYS.speakingHistory, EMPTY_SPEAKING);

  const writingBand  = writingHistory[0] ? bandOf(writingHistory[0].feedback) : null;
  const speakingBand = speakingHistory[0]?.feedback.band ?? null;

  if (!ready) return <div className="flex-1 flex items-center justify-center"><p className="text-ink-faint font-ui">Loading...</p></div>;

  function startSession() {
    const q = queue(user.dailyNewWords, 60);
    if (q.length === 0) return;
    setSessionQueue(q);
    setInSession(true);
  }

  function handleGrade(card: VocabCard, grade: Grade, correct: boolean) {
    gradeCard(card, grade, correct);
  }

  if (inSession) {
    return (
      <FlashcardSession
        queue={sessionQueue}
        srsMode={user.srsMode}
        onGrade={handleGrade}
        onUngrade={undoLastGrade}
        onExit={() => setInSession(false)}
      />
    );
  }

  return (
    <Dashboard
      cards={cards}
      user={user}
      onStartVocab={startSession}
      bandScore={bandScore()}
      skillScores={skillScores}
      writingBand={writingBand}
      speakingBand={speakingBand}
    />
  );
}
