'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import type { VocabCard, UserProfile, Grade } from '@/types';
import type { RawVocabEntry } from '@/data/vocabulary';
import { LS, KEYS, subscribeToStorage } from '@/lib/storage';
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

/**
 * Build the deck: content from the vocabulary file, progress from storage.
 *
 * A saved card is never used whole. It carries a copy of the meaning, example
 * and id from the day it was saved, so reusing it would keep showing text that
 * has since been corrected, and two cards could end up with the same id.
 */
export function initCards(rawVocab: RawVocabEntry[]): VocabCard[] {
  const today = todayStr();

  const deck = rawVocab.map((raw, i): VocabCard => ({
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
  }));

  return applySavedProgress(deck, LS.get<VocabCard[]>(KEYS.cards, []));
}

/**
 * Carry saved SRS state onto an in-memory deck, matched by word.
 *
 * Returns the original array when nothing differs, so a write this hook made
 * itself does not cause a pointless re-render. Matching on the word rather than
 * the id is deliberate: ids are positions in the static vocabulary file, so a
 * saved deck from a different revision of that file would otherwise attach
 * progress to the wrong cards.
 */
export function applySavedProgress(deck: VocabCard[], saved: VocabCard[]): VocabCard[] {
  if (saved.length === 0) return deck;

  const byWord = new Map(saved.map(c => [c.word.toLowerCase(), c]));
  let changed = false;

  const next = deck.map(card => {
    const s = byWord.get(card.word.toLowerCase());
    if (!s) return card;
    if (s.state === card.state && s.ease === card.ease && s.interval === card.interval
      && s.due === card.due && s.reps === card.reps && s.lapses === card.lapses) {
      return card;
    }
    changed = true;
    return { ...card, state: s.state, ease: s.ease, interval: s.interval, due: s.due, reps: s.reps, lapses: s.lapses };
  });

  return changed ? next : deck;
}

/** One reversible grade: the card and profile exactly as they were before it. */
interface UndoEntry {
  card: VocabCard;
  user: UserProfile;
}

export function useVocabStore() {
  const [cards, setCards] = useState<VocabCard[]>([]);
  const [user, setUser]   = useState<UserProfile>(DEFAULT_USER);
  const [ready, setReady] = useState(false);
  const undoStack = useRef<UndoEntry[]>([]);
  const cardsRef  = useLatest(cards);
  const userRef   = useLatest(user);

  useEffect(() => {
    let cancelled = false;
    // Lazy-load the vocab JSON (~0.8MB) only when this hook actually mounts.
    // Pages that don't import useVocabStore (e.g. Settings) won't pay the cost.
    import('@/data/vocabulary').then(({ RAW_VOCAB }) => {
      if (cancelled) return;
      const savedUser = LS.get<UserProfile>(KEYS.user, DEFAULT_USER);
      const initedCards = initCards(RAW_VOCAB);
      setUser(savedUser);
      setCards(initedCards);
      setReady(true);
    });
    return () => { cancelled = true; };
  }, []);

  // The deck also changes from outside this hook: the sync loop writes a merged
  // snapshot from the account's other devices straight into storage. Without
  // re-reading here the screen would keep showing whatever was loaded at mount,
  // and a phone that had just synced would look as though it never had.
  useEffect(() => {
    if (!ready) return;
    return subscribeToStorage(() => {
      const savedCards = LS.get<VocabCard[]>(KEYS.cards, []);
      const savedUser  = LS.get<UserProfile>(KEYS.user, DEFAULT_USER);
      setCards(prev => applySavedProgress(prev, savedCards));
      setUser(prev => (prev === savedUser ? prev : savedUser));
    });
  }, [ready]);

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

    // Everything below reads from refs rather than state updaters. Updaters run
    // during render and must be pure; persisting from inside one meant a write
    // — and the storage notification it emits — happened mid-render, which
    // React rejects now that other hooks subscribe to that channel.
    const prevCards = cardsRef.current;
    const prevUser  = userRef.current;

    // Snapshot before mutating, so stepping back restores the exact prior state.
    undoStack.current.push({
      card: prevCards.find(c => c.id === card.id) ?? card,
      user: prevUser,
    });

    const nextCards = prevCards.map(c => c.id === card.id ? updated : c);

    const doneToday = today === prevUser.lastStudyDate ? prevUser.doneToday + 1 : 1;
    // Immutable update of dailyLog (no in-place mutation of inner objects)
    const existingIdx = prevUser.dailyLog.findIndex(l => l.date === today);
    const log = existingIdx >= 0
      ? prevUser.dailyLog.map((l, i) => i === existingIdx ? { ...l, words: l.words + 1 } : l)
      : [...prevUser.dailyLog, { date: today, words: 1 }];

    const streak = today === prevUser.lastStudyDate
      ? prevUser.streak
      : isYesterday(prevUser.lastStudyDate)
        ? prevUser.streak + 1
        : 1;

    // Exponential moving average over the last ~20 answers (alpha = 1/20)
    // This converges quickly and doesn't accumulate rounding drift like the previous formula.
    const ALPHA = 0.05;
    const sample = correct ? 1 : 0;
    const recentAccuracy = prevUser.recentAccuracy * (1 - ALPHA) + sample * ALPHA;

    const nextUser: UserProfile = {
      ...prevUser,
      doneToday,
      lastStudyDate: today,
      streak,
      recentAccuracy: parseFloat(recentAccuracy.toFixed(3)),
      dailyLog: log.slice(-30),
    };

    setCards(nextCards);
    setUser(nextUser);
    LS.set(KEYS.cards, nextCards);
    LS.set(KEYS.user, nextUser);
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

    const nextCards = cardsRef.current.map(c => c.id === entry.card.id ? entry.card : c);
    setCards(nextCards);
    setUser(entry.user);
    LS.set(KEYS.cards, nextCards);
    LS.set(KEYS.user, entry.user);
  }, [cardsRef]);

  const queue = useCallback((maxNew = 20, maxReview = 60) =>
    buildQueue(cards, maxNew, maxReview), [cards]);

  const bandScore = useCallback(() =>
    predictBand(cards, user.recentAccuracy, user.streak), [cards, user]);

  return { cards, user, ready, saveCards, saveUser, gradeCard, undoLastGrade, queue, bandScore };
}

function isYesterday(dateStr: string): boolean {
  if (!dateStr) return false;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === todayStr(yesterday);
}
