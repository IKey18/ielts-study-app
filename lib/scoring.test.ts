import { describe, it, expect } from 'vitest';
import { estimateBand, fmt, wc, todayStr } from './scoring';

describe('estimateBand', () => {
  it('maps a perfect score to band 9', () => {
    expect(estimateBand(40, 40)).toBe('9.0');
  });

  it('maps common raw scores to the published IELTS bands', () => {
    expect(estimateBand(30, 40)).toBe('7.0');
    expect(estimateBand(26, 40)).toBe('6.5');
    expect(estimateBand(23, 40)).toBe('6.0');
  });

  it('scales a short practice set up to the 40-question table', () => {
    // 10/13 ≈ 31/40 → band 7.0
    expect(estimateBand(10, 13)).toBe('7.0');
  });

  it('floors at the lowest band it reports', () => {
    expect(estimateBand(0, 40)).toBe('4.5');
  });

  it('returns a placeholder instead of dividing by zero', () => {
    expect(estimateBand(0, 0)).toBe('—');
  });

  it('never decreases as the score improves', () => {
    const bands = Array.from({ length: 41 }, (_, i) => parseFloat(estimateBand(i, 40)));
    for (let i = 1; i < bands.length; i++) {
      expect(bands[i]).toBeGreaterThanOrEqual(bands[i - 1]);
    }
  });
});

describe('fmt', () => {
  it('formats seconds as mm:ss', () => {
    expect(fmt(0)).toBe('00:00');
    expect(fmt(59)).toBe('00:59');
    expect(fmt(60)).toBe('01:00');
    expect(fmt(3600)).toBe('60:00');
  });

  it('zero-pads both fields', () => {
    expect(fmt(65)).toBe('01:05');
  });
});

describe('wc', () => {
  it('counts words separated by single spaces', () => {
    expect(wc('I am a student')).toBe(4);
  });

  it('counts an empty or whitespace-only essay as zero', () => {
    expect(wc('')).toBe(0);
    expect(wc('   \n  ')).toBe(0);
  });

  it('is not fooled by repeated whitespace or newlines', () => {
    expect(wc('one   two\n\nthree')).toBe(3);
  });

  it('ignores leading and trailing whitespace', () => {
    expect(wc('  hello world  ')).toBe(2);
  });
});

describe('todayStr', () => {
  it('formats a date as YYYY-MM-DD', () => {
    expect(todayStr(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayStr(new Date(2026, 11, 31))).toBe('2026-12-31');
  });

  // The whole point of this helper: toISOString() would report the previous day
  // for anyone east of UTC late in the evening, corrupting SRS due dates.
  it('uses local calendar date, not UTC', () => {
    const lateEvening = new Date(2026, 5, 3, 23, 30);
    expect(todayStr(lateEvening)).toBe('2026-06-03');
  });

  it('defaults to the current date', () => {
    expect(todayStr()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
