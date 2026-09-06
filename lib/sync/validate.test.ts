import { describe, it, expect } from 'vitest';
import { parseEnvelope, parsePayload } from './validate';

const profile = {
  name: '', targetScore: 7, targetDate: '', dailyMins: 30, dailyNewWords: 10,
  streak: 3, lastStudyDate: '2026-09-06', doneToday: 5, recentAccuracy: 0.7,
  srsMode: 'simple',
  reminders: { morning: true, morningTime: '07:00', night: false, nightTime: '22:00', noon: false },
  dailyLog: [{ date: '2026-09-06', words: 12 }],
};

const payload = {
  cards: { inevitable: { state: 'review', ease: 2.5, interval: 4, due: '2026-09-10', reps: 3, lapses: 1 } },
  profile,
  skillScores: {
    reading:   [{ skill: 'reading', date: '2026-09-05', correct: 30, total: 40, band: '7.0', testType: 'fulltest' }],
    listening: [],
  },
  writingHistory:  [{ id: 'w1', date: '2026-09-05', feedback: { band: 7 } }],
  speakingHistory: [],
};

const envelope = { payload, updatedAt: '2026-09-06T10:00:00.000Z' };

describe('parsePayload', () => {
  it('accepts a well-formed snapshot', () => {
    expect(parsePayload(payload)).not.toBeNull();
  });

  it.each([
    ['a card state that is not an SRS state', { state: 'done' }],
    ['a due date that is not YYYY-MM-DD',     { due: '10/09/2026' }],
    ['a negative rep count',                  { reps: -1 }],
    ['a rep count that is not a number',      { reps: '3' }],
    ['a non-finite ease',                     { ease: Number.POSITIVE_INFINITY }],
  ])('rejects %s', (_label, patch) => {
    const bad = { ...payload, cards: { inevitable: { ...payload.cards.inevitable, ...patch } } };
    expect(parsePayload(bad)).toBeNull();
  });

  it('rejects a skill list filed under the wrong skill', () => {
    const bad = {
      ...payload,
      skillScores: { ...payload.skillScores, listening: payload.skillScores.reading },
    };
    expect(parsePayload(bad)).toBeNull();
  });

  it('rejects a history entry with no id to merge on', () => {
    const bad = { ...payload, writingHistory: [{ date: '2026-09-05' }] };
    expect(parsePayload(bad)).toBeNull();
  });

  it('rejects a daily log row with a malformed date', () => {
    const bad = { ...payload, profile: { ...profile, dailyLog: [{ date: 'yesterday', words: 3 }] } };
    expect(parsePayload(bad)).toBeNull();
  });

  it.each([null, 'a string', 42, [], undefined])('rejects %p as a payload', v => {
    expect(parsePayload(v)).toBeNull();
  });
});

describe('parseEnvelope', () => {
  it('accepts a well-formed envelope and normalises the timestamp', () => {
    const parsed = parseEnvelope({ ...envelope, updatedAt: '2026-09-06T19:00:00+09:00' });
    expect(parsed?.updatedAt).toBe('2026-09-06T10:00:00.000Z');
  });

  it('rejects an unparseable timestamp', () => {
    expect(parseEnvelope({ ...envelope, updatedAt: 'soon' })).toBeNull();
  });

  it('rejects a missing timestamp', () => {
    expect(parseEnvelope({ payload })).toBeNull();
  });

  it('rejects an envelope whose payload is malformed', () => {
    expect(parseEnvelope({ ...envelope, payload: { cards: {} } })).toBeNull();
  });
});
