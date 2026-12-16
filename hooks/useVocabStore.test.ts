import { afterEach, describe, it, expect, vi } from 'vitest';
import { applySavedProgress, initCards } from './useVocabStore';
import { KEYS } from '@/lib/storage';
import type { RawVocabEntry } from '@/data/vocabulary';
import type { VocabCard } from '@/types';

function card(over: Partial<VocabCard> = {}): VocabCard {
  return {
    id: 1, word: 'inevitable', meaning: '避けられない', level: 'Academic',
    pos: '', ipa: '', example: '', example_ja: '',
    synonyms: [], frequency: 3, collocations: [], topic: '', note: '',
    state: 'new', ease: 2.5, interval: 0, due: '2026-09-08', reps: 0, lapses: 0,
    ...over,
  };
}

describe('applySavedProgress', () => {
  it('carries saved SRS state onto the deck', () => {
    const deck  = [card({ word: 'inevitable' }), card({ id: 2, word: 'sustain' })];
    const saved = [card({ word: 'inevitable', state: 'review', reps: 5, interval: 9, due: '2026-09-20' })];

    const next = applySavedProgress(deck, saved);
    expect(next[0]).toMatchObject({ state: 'review', reps: 5, interval: 9, due: '2026-09-20' });
    expect(next[1]).toBe(deck[1]);   // untouched card keeps its identity
  });

  it('leaves the static half of a card alone', () => {
    const deck  = [card({ word: 'inevitable', meaning: '避けられない', example: 'It was inevitable.' })];
    const saved = [card({ word: 'inevitable', meaning: 'STALE', example: 'STALE', reps: 3 })];

    const [merged] = applySavedProgress(deck, saved);
    expect(merged.meaning).toBe('避けられない');
    expect(merged.example).toBe('It was inevitable.');
    expect(merged.reps).toBe(3);
  });

  it('returns the same array when nothing differs, so no re-render is triggered', () => {
    const deck = [card({ state: 'review', reps: 4 })];
    expect(applySavedProgress(deck, [card({ state: 'review', reps: 4 })])).toBe(deck);
  });

  it('returns the same array when there is nothing saved yet', () => {
    const deck = [card()];
    expect(applySavedProgress(deck, [])).toBe(deck);
  });

  it('matches on the word, not the id', () => {
    // A saved deck from an older revision of the vocabulary file: same word,
    // different position, so its id no longer lines up.
    const deck  = [card({ id: 42, word: 'sustain' })];
    const saved = [card({ id: 7,  word: 'Sustain', state: 'mastered', reps: 8 })];

    const [merged] = applySavedProgress(deck, saved);
    expect(merged.state).toBe('mastered');
    expect(merged.reps).toBe(8);
    expect(merged.id).toBe(42);      // the deck's own id survives
  });

  it('ignores saved words that are no longer in the deck', () => {
    const deck = [card({ word: 'sustain' })];
    expect(applySavedProgress(deck, [card({ word: 'removed-word', reps: 9 })])).toBe(deck);
  });
});

describe('initCards', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('takes content and ids from the file, and only progress from a saved deck', () => {
    const saved = [
      card({ id: 2, word: 'inevitable', meaning: 'OLD', state: 'review', reps: 5, interval: 9, due: '2026-09-20' }),
      card({ id: 9, word: 'removed-word', state: 'mastered', reps: 9 }),
    ];
    const store = { getItem: (k: string) => (k === KEYS.cards ? JSON.stringify(saved) : null) };
    vi.stubGlobal('localStorage', store);
    vi.stubGlobal('window', { localStorage: store });

    const file = [{ word: 'inevitable', meaning: 'NEW' }, { word: 'sustain', meaning: 'x' }] as RawVocabEntry[];
    const deck = initCards(file);

    expect(deck.map(c => [c.id, c.word, c.meaning])).toEqual([[1, 'inevitable', 'NEW'], [2, 'sustain', 'x']]);
    expect(deck[0]).toMatchObject({ state: 'review', reps: 5, interval: 9, due: '2026-09-20' });
    expect(deck[1].state).toBe('new');
  });
});
