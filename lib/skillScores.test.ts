import { describe, it, expect } from 'vitest';
import { avgBand, overallBand, writingBand, writingBandText } from './skillScores';
import type { SkillScore } from '@/types';

function score(band: string): SkillScore {
  return { skill: 'reading', date: '2026-06-01', correct: 30, total: 40, band, testType: 'practice' };
}

describe('avgBand', () => {
  it('returns null when there is nothing to average', () => {
    expect(avgBand([])).toBeNull();
  });

  it('returns the single score when only one attempt exists', () => {
    expect(avgBand([score('7.0')])).toBe(7.0);
  });

  it('averages several attempts', () => {
    expect(avgBand([score('6.0'), score('7.0')])).toBe(6.5);
  });

  // IELTS reports only whole and half bands.
  it('rounds to the nearest half band', () => {
    expect(avgBand([score('6.0'), score('6.5')])).toBe(6.5);   // 6.25 → 6.5
    expect(avgBand([score('6.0'), score('6.0'), score('6.5')])).toBe(6.0); // 6.166 → 6.0
  });
});

describe('writingBand', () => {
  it('is the examiner estimate when the grade has one', () => {
    expect(writingBand({ band: 5, examiner: { band: 6 } })).toBe(6);
    expect(writingBandText({ band: 5, examiner: { band: 6 } })).toBe('6.0');
    expect(writingBandText({ band: 6, examiner: { band: 7.5, orMore: true } })).toBe('7.5+');
  });

  it("is Claude's own band on grades from before the estimate", () => {
    expect(writingBand({ band: 5.5 })).toBe(5.5);
    expect(writingBandText({ band: 5.5 })).toBe('5.5');
  });
});

describe('overallBand', () => {
  it('returns null when no skill has been attempted', () => {
    expect(overallBand([])).toBeNull();
    expect(overallBand([null, null])).toBeNull();
  });

  it('averages only the skills that have a score', () => {
    expect(overallBand([7.0, null, 6.0, null])).toBe(6.5);
  });

  it('averages all four skills when present', () => {
    expect(overallBand([7.0, 7.0, 6.0, 6.0])).toBe(6.5);
  });

  it('rounds to the nearest half band, matching IELTS reporting', () => {
    expect(overallBand([6.5, 6.5, 6.5, 7.0])).toBe(6.5);  // 6.625 → 6.5
    expect(overallBand([6.5, 7.0, 7.0, 7.0])).toBe(7.0);  // 6.875 → 7.0
  });

  it('is unaffected by the order of the inputs', () => {
    expect(overallBand([5.5, 8.0, null, 6.5])).toBe(overallBand([6.5, null, 8.0, 5.5]));
  });
});
