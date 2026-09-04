import type { VocabCard, Grade } from '@/types';
import { todayStr } from './scoring';

const MIN_EASE = 1.3;

export function schedule(card: VocabCard, grade: Grade): VocabCard {
  const now = new Date();
  let { ease, interval, reps, lapses, state } = card;

  if (state === 'new' || state === 'learning') {
    if (grade === 'again') {
      interval = 0.007; // ~10 min
    } else if (grade === 'good') {
      interval = 1;
      state = 'review';
      reps++;
    } else if (grade === 'easy') {
      interval = 4;
      state = 'review';
      reps++;
    } else {
      // hard
      interval = 0.007;
    }
  } else {
    // review / mastered
    if (grade === 'again') {
      lapses++;
      ease = Math.max(MIN_EASE, ease - 0.2);
      interval = 1;
      state = 'learning';
    } else if (grade === 'hard') {
      ease = Math.max(MIN_EASE, ease - 0.15);
      interval = Math.max(1, Math.round(interval * 1.2));
      reps++;
    } else if (grade === 'good') {
      ease = Math.max(MIN_EASE, ease + 0.15);
      interval = Math.max(1, Math.round(interval * ease));
      reps++;
    } else {
      // easy
      ease = Math.min(3.0, ease + 0.15);
      interval = Math.max(1, Math.round(interval * ease * 1.3));
      reps++;
    }
  }

  const mastered = interval >= 21 && reps >= 5;
  const dueDate = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

  return {
    ...card,
    state:    mastered ? 'mastered' : state,
    ease:     parseFloat(ease.toFixed(2)),
    interval: parseFloat(interval.toFixed(3)),
    reps,
    lapses,
    due: todayStr(dueDate),
  };
}

export function buildQueue(cards: VocabCard[], maxNew: number, maxReview: number): VocabCard[] {
  const today = todayStr();

  const due = cards.filter(
    c => c.state !== 'mastered' && c.state !== 'new' && c.due <= today,
  ).slice(0, maxReview);

  const newCards = cards.filter(c => c.state === 'new').slice(0, maxNew);

  // Interleave: 3 reviews per 1 new
  const queue: VocabCard[] = [];
  let ni = 0, ri = 0;
  while (ni < newCards.length || ri < due.length) {
    for (let i = 0; i < 3 && ri < due.length; i++) queue.push(due[ri++]);
    if (ni < newCards.length) queue.push(newCards[ni++]);
  }
  return queue;
}

export function predictBand(cards: VocabCard[], accuracy: number, studyDays: number): number {
  const mastered = cards.filter(c => c.state === 'mastered').length;
  const raw = 5.5 + (mastered / 2000) * 1.5 + (accuracy - 0.7) * 0.5 + Math.min(studyDays / 100, 1) * 0.3;
  return Math.min(8.5, Math.max(5.0, parseFloat(raw.toFixed(1))));
}
