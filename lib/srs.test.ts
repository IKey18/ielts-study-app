import { describe, it, expect } from 'vitest';
import { schedule, buildQueue, predictBand } from './srs';
import { todayStr } from './scoring';
import type { VocabCard, CardState } from '@/types';

function card(over: Partial<VocabCard> = {}): VocabCard {
  return {
    id: 1, word: 'inevitable', meaning: '避けられない', level: 'Academic',
    pos: '', ipa: '', example: '', example_ja: '',
    synonyms: [], frequency: 3, collocations: [], topic: '', note: '',
    state: 'new', ease: 2.5, interval: 0, due: todayStr(), reps: 0, lapses: 0,
    ...over,
  };
}

/** Days between today and a `YYYY-MM-DD` due date. */
function daysUntilDue(due: string): number {
  const ms = new Date(due + 'T00:00:00').getTime() - new Date(todayStr() + 'T00:00:00').getTime();
  return Math.round(ms / 86_400_000);
}

describe('schedule', () => {
  describe('a new card', () => {
    it('graduates to review and comes back tomorrow on "good"', () => {
      const next = schedule(card(), 'good');
      expect(next.state).toBe('review');
      expect(next.reps).toBe(1);
      expect(daysUntilDue(next.due)).toBe(1);
    });

    it('graduates with a longer interval on "easy"', () => {
      const next = schedule(card(), 'easy');
      expect(next.state).toBe('review');
      expect(daysUntilDue(next.due)).toBe(4);
    });

    it('stays unlearned and returns within the day on "again"', () => {
      const next = schedule(card(), 'again');
      expect(next.state).toBe('new');
      expect(next.reps).toBe(0);
      expect(next.interval).toBeLessThan(1);
    });

    it('does not count "hard" as a repetition', () => {
      const next = schedule(card(), 'hard');
      expect(next.reps).toBe(0);
      expect(next.interval).toBeLessThan(1);
    });
  });

  describe('a card in review', () => {
    const reviewing = card({ state: 'review', interval: 10, ease: 2.5, reps: 3 });

    it('multiplies the interval by ease on "good"', () => {
      const next = schedule(reviewing, 'good');
      expect(next.interval).toBeGreaterThan(reviewing.interval);
      expect(next.reps).toBe(4);
      expect(next.state).toBe('review');
    });

    it('grows the interval more slowly on "hard" than on "good"', () => {
      const hard = schedule(reviewing, 'hard');
      const good = schedule(reviewing, 'good');
      expect(hard.interval).toBeGreaterThan(reviewing.interval);
      expect(hard.interval).toBeLessThan(good.interval);
    });

    it('grows the interval fastest on "easy"', () => {
      const good = schedule(reviewing, 'good');
      const easy = schedule(reviewing, 'easy');
      expect(easy.interval).toBeGreaterThan(good.interval);
    });

    it('lowers ease when the card is hard', () => {
      expect(schedule(reviewing, 'hard').ease).toBeLessThan(reviewing.ease);
    });

    it('raises ease when the card is easy', () => {
      expect(schedule(reviewing, 'easy').ease).toBeGreaterThan(reviewing.ease);
    });
  });

  describe('lapses', () => {
    it('sends a forgotten card back to learning and records the lapse', () => {
      const next = schedule(card({ state: 'review', interval: 30, reps: 6, lapses: 1 }), 'again');
      expect(next.state).toBe('learning');
      expect(next.lapses).toBe(2);
      expect(next.interval).toBe(1);
    });

    it('reduces ease on a lapse', () => {
      const before = card({ state: 'review', interval: 30, ease: 2.5 });
      expect(schedule(before, 'again').ease).toBeLessThan(2.5);
    });

    it('never lets ease fall below the SM-2 floor of 1.3', () => {
      let c = card({ state: 'review', interval: 10, ease: 1.35 });
      for (let i = 0; i < 20; i++) c = schedule(c, 'again');
      expect(c.ease).toBeGreaterThanOrEqual(1.3);
    });
  });

  describe('mastery', () => {
    it('marks a card mastered once the interval and rep count are high enough', () => {
      const next = schedule(card({ state: 'review', interval: 20, ease: 2.5, reps: 5 }), 'good');
      expect(next.interval).toBeGreaterThanOrEqual(21);
      expect(next.state).toBe('mastered');
    });

    it('does not mark a long interval as mastered without enough repetitions', () => {
      const next = schedule(card({ state: 'review', interval: 30, ease: 2.5, reps: 1 }), 'good');
      expect(next.state).not.toBe('mastered');
    });
  });

  it('does not mutate the card it is given', () => {
    const original = card({ state: 'review', interval: 10, reps: 2 });
    const snapshot = { ...original };
    schedule(original, 'good');
    expect(original).toEqual(snapshot);
  });
});

describe('buildQueue', () => {
  const today     = todayStr();
  const tomorrow  = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return todayStr(d); })();
  const yesterday = (() => { const d = new Date(); d.setDate(d.getDate() - 1); return todayStr(d); })();

  function deck(states: [CardState, string][]): VocabCard[] {
    return states.map(([state, due], i) => card({ id: i + 1, word: `w${i}`, state, due }));
  }

  it('includes cards that are due today or overdue', () => {
    const queue = buildQueue(deck([['review', today], ['review', yesterday]]), 0, 10);
    expect(queue).toHaveLength(2);
  });

  it('excludes cards not yet due', () => {
    const queue = buildQueue(deck([['review', tomorrow]]), 0, 10);
    expect(queue).toHaveLength(0);
  });

  it('excludes mastered cards from review', () => {
    const queue = buildQueue(deck([['mastered', yesterday]]), 0, 10);
    expect(queue).toHaveLength(0);
  });

  it('respects the new-card limit', () => {
    const queue = buildQueue(deck(Array(50).fill(['new', today])), 5, 0);
    expect(queue).toHaveLength(5);
  });

  it('respects the review limit', () => {
    const queue = buildQueue(deck(Array(50).fill(['review', today])), 0, 8);
    expect(queue).toHaveLength(8);
  });

  it('returns an empty queue for an empty deck', () => {
    expect(buildQueue([], 10, 10)).toEqual([]);
  });

  it('includes every selected card exactly once', () => {
    const cards = deck([
      ['new', today], ['new', today], ['new', today],
      ['review', today], ['review', today],
    ]);
    const queue = buildQueue(cards, 3, 2);
    expect(queue).toHaveLength(5);
    expect(new Set(queue.map(c => c.id)).size).toBe(5);
  });

  it('interleaves new cards among reviews rather than queueing them all at the end', () => {
    const reviewCount = 6;
    const cards = [
      ...Array.from({ length: reviewCount }, (_, i) =>
        card({ id: i + 1, word: `r${i}`, state: 'review' as const, due: today })),
      ...Array.from({ length: 2 }, (_, i) =>
        card({ id: 100 + i, word: `n${i}`, state: 'new' as const, due: today })),
    ];
    const queue = buildQueue(cards, 2, reviewCount);
    const states = queue.map(c => c.state);

    // The first new card should surface before the reviews are exhausted,
    // so a session mixes recall practice with fresh material throughout.
    expect(states.indexOf('new')).toBeLessThan(reviewCount);
    // Reviews still come first within each batch (3 reviews per new card).
    expect(states.slice(0, 3).every(s => s === 'review')).toBe(true);
  });
});

describe('predictBand', () => {
  const deckOf = (mastered: number) =>
    Array.from({ length: mastered }, (_, i) => card({ id: i, state: 'mastered' }));

  it('stays within the IELTS band range it advertises', () => {
    expect(predictBand([], 0, 0)).toBeGreaterThanOrEqual(5.0);
    expect(predictBand(deckOf(5000), 1, 500)).toBeLessThanOrEqual(8.5);
  });

  it('predicts a higher band as more words are mastered', () => {
    const few  = predictBand(deckOf(100),  0.8, 30);
    const many = predictBand(deckOf(1500), 0.8, 30);
    expect(many).toBeGreaterThan(few);
  });

  it('predicts a higher band for better accuracy', () => {
    expect(predictBand(deckOf(500), 0.9, 30)).toBeGreaterThan(predictBand(deckOf(500), 0.6, 30));
  });

  it('rewards a longer study history', () => {
    expect(predictBand(deckOf(500), 0.8, 100)).toBeGreaterThan(predictBand(deckOf(500), 0.8, 0));
  });

  it('reports bands in one decimal place', () => {
    const band = predictBand(deckOf(637), 0.83, 41);
    expect(band).toBe(Number(band.toFixed(1)));
  });
});
