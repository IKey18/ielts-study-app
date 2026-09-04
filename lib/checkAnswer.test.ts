import { describe, it, expect } from 'vitest';
import { checkAnswer, scoreGroup } from './checkAnswer';

describe('checkAnswer', () => {
  describe('exact matching', () => {
    it('accepts an identical answer', () => {
      expect(checkAnswer('yoga', 'yoga')).toBe(true);
    });

    it('ignores case', () => {
      expect(checkAnswer('YOGA', 'yoga')).toBe(true);
      expect(checkAnswer('Direct Debit', 'direct debit')).toBe(true);
    });

    it('ignores surrounding and repeated whitespace', () => {
      expect(checkAnswer('  city centre  ', 'city centre')).toBe(true);
      expect(checkAnswer('city    centre', 'city centre')).toBe(true);
    });

    it('rejects a wrong answer', () => {
      expect(checkAnswer('pilates', 'yoga')).toBe(false);
    });
  });

  describe('empty input', () => {
    it('treats an unanswered question as incorrect', () => {
      expect(checkAnswer('', 'yoga')).toBe(false);
    });

    // Guards a real trap: '' is falsy, so an empty expected answer must not
    // silently pass just because the user also left it blank.
    it('does not credit a blank answer against a blank key', () => {
      expect(checkAnswer('', '')).toBe(false);
    });
  });

  describe('punctuation-insensitive matching', () => {
    it('matches phone numbers written with or without spaces', () => {
      expect(checkAnswer('07734 621498', '07734621498')).toBe(true);
      expect(checkAnswer('07734-621498', '07734621498')).toBe(true);
    });

    it('matches postcodes regardless of internal spacing', () => {
      expect(checkAnswer('SE124HT', 'SE12 4HT')).toBe(true);
    });

    it('still rejects different digits', () => {
      expect(checkAnswer('07734 621499', '07734621498')).toBe(false);
    });
  });

  describe('alternative answers separated by slash', () => {
    it('accepts either alternative', () => {
      expect(checkAnswer('lorry', 'lorry/truck')).toBe(true);
      expect(checkAnswer('truck', 'lorry/truck')).toBe(true);
    });

    it('tolerates spaces around the separator', () => {
      expect(checkAnswer('truck', 'lorry / truck')).toBe(true);
    });

    it('rejects a value that is not one of the alternatives', () => {
      expect(checkAnswer('van', 'lorry/truck')).toBe(false);
    });
  });

  describe('sentence completion', () => {
    const T = 'sentence_completion';

    it('accepts the exact expected phrase', () => {
      expect(checkAnswer('school start times', 'school start times', T)).toBe(true);
    });

    it('accepts a prefix of the expected phrase', () => {
      expect(checkAnswer('school start', 'school start times', T)).toBe(true);
    });

    it('accepts an answer that extends the expected phrase', () => {
      expect(checkAnswer('school start times daily', 'school start times', T)).toBe(true);
    });

    it('rejects an unrelated phrase', () => {
      expect(checkAnswer('bus timetable', 'school start times', T)).toBe(false);
    });

    // Prefix matching is deliberately lenient, but it must not turn a single
    // shared letter into a pass.
    it('rejects a one-letter answer that merely shares a first letter', () => {
      expect(checkAnswer('s', 'school start times', T)).toBe(false);
    });
  });
});

describe('scoreGroup', () => {
  it('counts correct answers and reports the total', () => {
    const result = scoreGroup([
      { userAnswer: 'yoga',        correctAnswer: 'yoga' },
      { userAnswer: 'swimming',    correctAnswer: 'yoga' },
      { userAnswer: 'city centre', correctAnswer: 'city centre' },
    ]);
    expect(result).toEqual({ correct: 2, total: 3 });
  });

  it('counts unanswered questions toward the total but not the score', () => {
    const result = scoreGroup([
      { userAnswer: '',     correctAnswer: 'yoga' },
      { userAnswer: 'jake', correctAnswer: 'Jake' },
    ]);
    expect(result).toEqual({ correct: 1, total: 2 });
  });

  it('returns zeroes for an empty group', () => {
    expect(scoreGroup([])).toEqual({ correct: 0, total: 0 });
  });

  it('applies the per-question type when scoring', () => {
    const result = scoreGroup([
      { userAnswer: 'school start', correctAnswer: 'school start times', type: 'sentence_completion' },
      { userAnswer: 'school start', correctAnswer: 'school start times' },
    ]);
    expect(result).toEqual({ correct: 1, total: 2 });
  });
});
