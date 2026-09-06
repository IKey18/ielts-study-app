import { describe, it, expect } from 'vitest';
import {
  cardVersion, mergeCards, mergeDailyLog, mergeSkillList,
  mergeHistory, mergeProfile, mergeEnvelopes,
} from './merge';
import type { CardProgress, SyncEnvelope, SyncPayload } from './types';
import type { SkillScore, UserProfile } from '@/types';

function prog(over: Partial<CardProgress> = {}): CardProgress {
  return { state: 'review', ease: 2.5, interval: 1, due: '2026-09-10', reps: 0, lapses: 0, ...over };
}

function profile(over: Partial<UserProfile> = {}): UserProfile {
  return {
    name: '', targetScore: 7, targetDate: '', dailyMins: 30, dailyNewWords: 10,
    streak: 0, lastStudyDate: '2026-09-01', doneToday: 0, recentAccuracy: 0.5,
    srsMode: 'simple',
    reminders: { morning: false, morningTime: '07:00', night: false, nightTime: '22:00', noon: false },
    dailyLog: [],
    ...over,
  };
}

function score(over: Partial<SkillScore> = {}): SkillScore {
  return { skill: 'reading', date: '2026-09-01', correct: 30, total: 40, band: '7.0', testType: 'fulltest', ...over };
}

const entry = (id: string, date: string) => ({ id, date });

describe('cardVersion', () => {
  it('counts every grade, including lapses', () => {
    expect(cardVersion(prog({ reps: 4, lapses: 2 }))).toBe(6);
  });
});

describe('mergeCards', () => {
  it('keeps the side that has studied the card further', () => {
    const phone = { '1': prog({ reps: 5 }) };
    const pc    = { '1': prog({ reps: 2 }) };
    expect(mergeCards(pc, phone)['1'].reps).toBe(5);
    expect(mergeCards(phone, pc)['1'].reps).toBe(5);
  });

  it('counts a lapse as progress, not a reset', () => {
    const lapsed  = prog({ reps: 3, lapses: 1 });   // graded 4 times
    const earlier = prog({ reps: 3, lapses: 0 });   // graded 3 times
    expect(mergeCards({ '1': earlier }, { '1': lapsed })['1']).toEqual(lapsed);
  });

  it('breaks a tie on the later scheduled review', () => {
    const older = prog({ reps: 3, due: '2026-09-05' });
    const newer = prog({ reps: 3, due: '2026-09-20' });
    expect(mergeCards({ '1': older }, { '1': newer })['1'].due).toBe('2026-09-20');
    expect(mergeCards({ '1': newer }, { '1': older })['1'].due).toBe('2026-09-20');
  });

  it('keeps cards only one device has seen', () => {
    const merged = mergeCards({ '1': prog() }, { '2': prog() });
    expect(Object.keys(merged).sort()).toEqual(['1', '2']);
  });
});

describe('mergeDailyLog', () => {
  it('takes the higher count for a shared day and sorts by date', () => {
    const merged = mergeDailyLog(
      [{ date: '2026-09-02', words: 10 }, { date: '2026-09-01', words: 5 }],
      [{ date: '2026-09-02', words: 25 }],
    );
    expect(merged).toEqual([
      { date: '2026-09-01', words: 5 },
      { date: '2026-09-02', words: 25 },
    ]);
  });
});

describe('mergeSkillList', () => {
  it('does not double an attempt both devices already hold', () => {
    const s = score();
    expect(mergeSkillList([s], [s])).toHaveLength(1);
  });

  it('keeps a genuinely repeated attempt with the same result', () => {
    const s = score();
    expect(mergeSkillList([s, s], [s])).toHaveLength(2);
  });

  it('keeps the most recent attempts when over the cap', () => {
    const many = Array.from({ length: 14 }, (_, i) =>
      score({ date: `2026-09-${String(i + 1).padStart(2, '0')}`, correct: i }));
    const merged = mergeSkillList(many, []);
    expect(merged).toHaveLength(10);
    expect(merged[merged.length - 1].date).toBe('2026-09-14');
  });
});

describe('mergeHistory', () => {
  it('unions by id and returns newest first', () => {
    const merged = mergeHistory(
      [entry('a', '2026-09-01'), entry('b', '2026-09-03')],
      [entry('b', '2026-09-03'), entry('c', '2026-09-05')],
    );
    expect(merged.map(e => e.id)).toEqual(['c', 'b', 'a']);
  });

  it('caps at 50, dropping the oldest', () => {
    const many = Array.from({ length: 60 }, (_, i) =>
      entry(String(i), `2026-09-${String((i % 28) + 1).padStart(2, '0')}`));
    expect(mergeHistory(many, [])).toHaveLength(50);
  });
});

describe('mergeProfile', () => {
  it('takes the better streak regardless of which side is newer', () => {
    const a = profile({ streak: 12 });
    const b = profile({ streak: 3 });
    expect(mergeProfile(a, b, false).streak).toBe(12);
    expect(mergeProfile(b, a, true).streak).toBe(12);
  });

  it('adds nothing when the two sides count different days', () => {
    const older = profile({ lastStudyDate: '2026-09-01', doneToday: 40 });
    const today = profile({ lastStudyDate: '2026-09-06', doneToday: 3 });
    const merged = mergeProfile(older, today, true);
    expect(merged.lastStudyDate).toBe('2026-09-06');
    expect(merged.doneToday).toBe(3);           // not 40, and not 43
  });

  it('takes the higher count when both mean the same day', () => {
    const a = profile({ lastStudyDate: '2026-09-06', doneToday: 4 });
    const b = profile({ lastStudyDate: '2026-09-06', doneToday: 9 });
    expect(mergeProfile(a, b, true).doneToday).toBe(9);
  });

  it('lets the most recently edited side win plain settings', () => {
    const a = profile({ targetScore: 8, dailyNewWords: 50 });
    const b = profile({ targetScore: 7, dailyNewWords: 10 });
    expect(mergeProfile(a, b, true).targetScore).toBe(8);
    expect(mergeProfile(a, b, false).targetScore).toBe(7);
  });
});

describe('mergeEnvelopes', () => {
  const payload = (over: Partial<SyncPayload> = {}): SyncPayload => ({
    cards: {}, profile: profile(), skillScores: { reading: [], listening: [] },
    writingHistory: [], speakingHistory: [], ...over,
  });

  const phone: SyncEnvelope = {
    updatedAt: '2026-09-06T09:00:00.000Z',
    payload: payload({
      cards: { '1': prog({ reps: 6 }), '2': prog({ reps: 1 }) },
      profile: profile({ streak: 9, targetScore: 8, lastStudyDate: '2026-09-06', doneToday: 12 }),
      skillScores: { reading: [score({ date: '2026-09-05' })], listening: [] },
    }),
  };

  const pc: SyncEnvelope = {
    updatedAt: '2026-09-05T09:00:00.000Z',
    payload: payload({
      cards: { '1': prog({ reps: 2 }), '3': prog({ reps: 4 }) },
      profile: profile({ streak: 4, targetScore: 7, lastStudyDate: '2026-09-05', doneToday: 30 }),
      skillScores: { reading: [], listening: [score({ skill: 'listening', date: '2026-09-04' })] },
    }),
  };

  it('gives the same result whichever device uploads first', () => {
    expect(mergeEnvelopes(phone, pc)).toEqual(mergeEnvelopes(pc, phone));
  });

  it('loses no studied card', () => {
    const merged = mergeEnvelopes(pc, phone);
    expect(Object.keys(merged.payload.cards).sort()).toEqual(['1', '2', '3']);
    expect(merged.payload.cards['1'].reps).toBe(6);
    expect(merged.payload.cards['3'].reps).toBe(4);
  });

  it('loses no test result', () => {
    const merged = mergeEnvelopes(pc, phone);
    expect(merged.payload.skillScores.reading).toHaveLength(1);
    expect(merged.payload.skillScores.listening).toHaveLength(1);
  });

  it('follows the newer device for settings and the better value for progress', () => {
    const merged = mergeEnvelopes(pc, phone);
    expect(merged.payload.profile.targetScore).toBe(8);   // phone edited last
    expect(merged.payload.profile.streak).toBe(9);
    expect(merged.updatedAt).toBe(phone.updatedAt);
  });

  it('is stable: merging a merged snapshot again changes nothing', () => {
    const once  = mergeEnvelopes(pc, phone);
    const twice = mergeEnvelopes(once, phone);
    expect(twice).toEqual(once);
  });
});
