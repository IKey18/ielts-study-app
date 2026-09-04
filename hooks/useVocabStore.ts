'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import type { VocabCard, UserProfile, Grade } from '@/types';
import type { RawVocabEntry } from '@/data/vocabulary';
import { LS, KEYS } from '@/lib/storage';
import { schedule, buildQueue, predictBand } from '@/lib/srs';
import { todayStr } from '@/lib/scoring';
import { useLatest } from './useLatest';

export const DEFAULT_USER: UserProfile = {
  name:           '',
  targetScore:    7.0,
  targetDate:     '',
  dailyMins:      25,
  dailyNewWords:  10,
  streak:         0,
  lastStudyDate:  '',
  doneToday:      0,
  recentAccuracy: 0.75,
  srsMode:        'simple',
  reminders:      { morning: true, morningTime: '07:30', night: true, nightTime: '22:30', noon: false },
  dailyLog:       [],
};

function initCards(rawVocab: RawVocabEntry[]): VocabCard[] {
  const saved: VocabCard[] = LS.get(KEYS.cards, []);
  const savedMap = new Map(saved.map(c => [c.word.toLowerCase(), c]));
  const today = todayStr();

  return rawVocab.map((raw, i) => {
    const key = raw.word.toLowerCase();
    if (savedMap.has(key)) return savedMap.get(key)!;
    return {
      id:           i + 1,
      word:         raw.word,
      meaning:      raw.meaning,
      level:        raw.level ?? 'Academic',
      pos:          raw.pos ?? '',
      ipa:          raw.ipa ?? '',
      example:      raw.example ?? '',
      example_ja:   raw.example_ja ?? '',
      synonyms:     raw.synonyms ?? [],
      frequency:    raw.frequency ?? 3,
      collocations: raw.collocations ?? [],
      topic:        raw.topic ?? '',
      note:         raw.note ?? '',
      state:        'new',
      ease:         2.5,
      interval:     0,
      due:          today,
      reps:         0,
      lapses:       0,
    };
  });
}

/** One reversible grade: the card and profile exactly as they were before it. */
interface UndoEntry {
  card: VocabCard;
  user: UserProfile;
}

export function useVocabStore() {
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [user, setUser]   = useState<UserProfile>(DEFAULT_USER);
  const [dark, setDark]   = useState(false);
  const [ready, setReady] = useState(false);
  const undoStack = useRef<UndoEntry[]>([]);
  const cardsRef  = useLatest(cards);
  const userRef   = useLatest(user);

  useEffect(() => {
    let cancelled = false;
    // Lazy-load the 1MB vocab JSON only when this hook actually mounts.
    // Pages that don't import useVocabStore (e.g. Settings) won't pay the cost.
    import('@/data/vocabulary').then(({ RAW_VOCAB }) => {
      if (cancelled) return;
      const savedUser = LS.get<UserProfile>(KEYS.user, DEFAULT_USER);
      const savedDark = LS.get<boolean>(KEYS.theme, false);
      const initedCards = initCards(RAW_VOCAB);
      setUser(savedUser);
      setCards(initedCards);
      setDark(savedDark);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  // Sync dark class on html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    LS.set(KEYS.theme, dark);
  }, [dark]);

  const saveCards = useCallback((next: VocabCard[]) => {
    setCards(next);
    LS.set(KEYS.cards, next);
  }, []);

  const saveUser = useCallback((next: UserProfile) => {
    setUser(next);
    LS.set(KEYS.user, next);
  }, []);

  const gradeCard = useCallback((card: VocabCard, grade: Grade, correct: boolean) => {
    const updated = schedule(card, grade);
    const today = todayStr();

    // Snapshot before mutating, so stepping back restores the exact prior state.
    // Taken here rather than inside a state updater, which must stay pure.
    undoStack.current.push({
      card: cardsRef.current.find(c => c.id === card.id) ?? card,
      user: userRef.current,
    });

    setCards(prev => {
      const next = prev.map(c => c.id === card.id ? updated : c);
      LS.set(KEYS.cards, next);
      return next;
    });

    setUser(prev => {
      const doneToday = today === prev.lastStudyDate ? prev.doneToday + 1 : 1;
      // Immutable update of dailyLog (no in-place mutation of inner objects)
      const existingIdx = prev.dailyLog.findIndex(l => l.date === today);
      const log = existingIdx >= 0
        ? prev.dailyLog.map((l, i) => i === existingIdx ? { ...l, words: l.words + 1 } : l)
        : [...prev.dailyLog, { date: today, words: 1 }];

      const streak = today === prev.lastStudyDate
        ? prev.streak
        : isYesterday(prev.lastStudyDate)
          ? prev.streak + 1
          : 1;

      // Exponential moving average over the last ~20 answers (alpha = 1/20)
      // This converges quickly and doesn't accumulate rounding drift like the previous formula.
      const ALPHA = 0.05;
      const sample = correct ? 1 : 0;
      const recentAccuracy = prev.recentAccuracy * (1 - ALPHA) + sample * ALPHA;

      const next: UserProfile = {
        ...prev,
        doneToday,
        lastStudyDate: today,
        streak,
        recentAccuracy: parseFloat(recentAccuracy.toFixed(3)),
        dailyLog: log.slice(-30),
      };
      LS.set(KEYS.user, next);
      return next;
    });
  }, [cardsRef, userRef]);

  /**
   * Reverse the most recent grade.
   *
   * Stepping back to a card the user already answered must not leave its SRS
   * schedule advanced or its answer counted twice in the daily total — so the
   * exact pre-grade card and profile snapshots are restored rather than
   * recomputed (the accuracy EMA is not invertible).
   */
  const undoLastGrade = useCallback(() => {
    const entry = undoStack.current.pop();
    if (!entry) return;

    setCards(prev => {
      const next = prev.map(c => c.id === entry.card.id ? entry.card : c);
      LS.set(KEYS.cards, next);
      return next;
    });
    LS.set(KEYS.user, entry.user);
    setUser(entry.user);
  }, []);

  const queue = useCallback((maxNew = 20, maxReview = 60) =>
    buildQueue(cards, maxNew, maxReview), [cards]);

  const bandScore = useCallback(() =>
    predictBand(cards, user.recentAccuracy, user.streak), [cards, user]);

  return { cards, user, dark, ready, saveCards, saveUser, setDark, gradeCard, undoLastGrade, queue, bandScore };
}

function isYesterday(dateStr: string): boolean {
  if (!dateStr) return false;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === todayStr(yesterday);
}
