import type { SkillScore, SkillScoreStore, UserProfile } from '@/types';
import type { CardProgress, SyncEnvelope, SyncPayload } from './types';

/** Matches the cap the local history writers apply. */
const MAX_HISTORY    = 50;
/** Matches `saveSkillScore`, which keeps only the most recent attempts. */
const MAX_PER_SKILL  = 10;

/**
 * How many times a card has been graded.
 *
 * `applyGrade` increments `reps` for every answer except "again", which
 * increments `lapses` instead — so the sum only ever grows. That makes it a
 * version number for free: no extra timestamp column, and no dependence on the
 * two devices agreeing about the time.
 */
export function cardVersion(c: CardProgress): number {
  return c.reps + c.lapses;
}

function isNewerCard(candidate: CardProgress, current: CardProgress): boolean {
  const vc = cardVersion(candidate);
  const vk = cardVersion(current);
  if (vc !== vk) return vc > vk;
  // Same number of grades on both sides: the later due date was scheduled by
  // the more recent review.
  return candidate.due > current.due;
}

/** Per card, keep whichever side has studied it further. */
export function mergeCards(
  a: Record<string, CardProgress>,
  b: Record<string, CardProgress>,
): Record<string, CardProgress> {
  const out: Record<string, CardProgress> = { ...a };
  for (const [id, incoming] of Object.entries(b)) {
    const current = out[id];
    if (!current || isNewerCard(incoming, current)) out[id] = incoming;
  }
  return out;
}

type DailyLog = UserProfile['dailyLog'];

/** One row per date, keeping the higher count — a day's total never shrinks. */
export function mergeDailyLog(a: DailyLog, b: DailyLog): DailyLog {
  const byDate = new Map<string, number>();
  for (const { date, words } of [...a, ...b]) {
    byDate.set(date, Math.max(byDate.get(date) ?? 0, words));
  }
  return [...byDate]
    .map(([date, words]) => ({ date, words }))
    .sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
}

function skillKey(s: SkillScore): string {
  return [s.skill, s.date, s.correct, s.total, s.band, s.testType].join('|');
}

/**
 * Union of two attempt lists, as a multiset.
 *
 * Both devices holding the same synced result must not double it, but sitting
 * the same test twice with the same score is a real thing that must survive.
 * Keeping, per identical result, as many copies as the side that has the most
 * satisfies both.
 */
export function mergeSkillList(a: SkillScore[], b: SkillScore[]): SkillScore[] {
  const tally = (xs: SkillScore[]) => {
    const m = new Map<string, number>();
    for (const s of xs) m.set(skillKey(s), (m.get(skillKey(s)) ?? 0) + 1);
    return m;
  };
  const ta = tally(a);
  const tb = tally(b);
  const taken = new Map<string, number>();
  const out: SkillScore[] = [];

  for (const s of [...a, ...b]) {
    const k       = skillKey(s);
    const allowed = Math.max(ta.get(k) ?? 0, tb.get(k) ?? 0);
    const used    = taken.get(k) ?? 0;
    if (used < allowed) {
      out.push(s);
      taken.set(k, used + 1);
    }
  }
  // Oldest first, then trimmed from the front — the order `saveSkillScore` keeps.
  out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  return out.slice(-MAX_PER_SKILL);
}

export function mergeSkillScores(a: SkillScoreStore, b: SkillScoreStore): SkillScoreStore {
  return {
    reading:   mergeSkillList(a.reading,   b.reading),
    listening: mergeSkillList(a.listening, b.listening),
  };
}

/**
 * Union of two graded-answer histories. Entries carry a generated id, so the
 * same entry arriving from both devices collapses exactly.
 */
export function mergeHistory<T extends { id: string; date: string }>(a: T[], b: T[]): T[] {
  const byId = new Map<string, T>();
  for (const e of [...a, ...b]) if (!byId.has(e.id)) byId.set(e.id, e);
  return [...byId.values()]
    .sort((x, y) => (x.date > y.date ? -1 : x.date < y.date ? 1 : 0))  // newest first
    .slice(0, MAX_HISTORY);
}

/**
 * Study counters merge on their own evidence; plain settings follow the clock.
 *
 * `preferA` says which side was edited more recently, and only decides fields a
 * user can simply change their mind about. Streaks and daily counts are earned,
 * so they take the better of the two instead.
 */
export function mergeProfile(a: UserProfile, b: UserProfile, preferA: boolean): UserProfile {
  const settingsFrom = preferA ? a : b;
  const lastStudyDate = a.lastStudyDate > b.lastStudyDate ? a.lastStudyDate : b.lastStudyDate;

  // `doneToday` counts one specific day, so it is only comparable when both
  // sides are talking about the same day.
  const doneToday =
    a.lastStudyDate === b.lastStudyDate ? Math.max(a.doneToday, b.doneToday)
    : a.lastStudyDate === lastStudyDate ? a.doneToday
    : b.doneToday;

  return {
    ...settingsFrom,
    streak:         Math.max(a.streak, b.streak),
    lastStudyDate,
    doneToday,
    recentAccuracy: settingsFrom.recentAccuracy,
    dailyLog:       mergeDailyLog(a.dailyLog, b.dailyLog),
  };
}

export function mergePayloads(a: SyncPayload, b: SyncPayload, preferA: boolean): SyncPayload {
  return {
    cards:           mergeCards(a.cards, b.cards),
    profile:         mergeProfile(a.profile, b.profile, preferA),
    skillScores:     mergeSkillScores(a.skillScores, b.skillScores),
    writingHistory:  mergeHistory(a.writingHistory,  b.writingHistory),
    speakingHistory: mergeHistory(a.speakingHistory, b.speakingHistory),
  };
}

/** Merge two snapshots. Order of arguments does not change the result. */
export function mergeEnvelopes(a: SyncEnvelope, b: SyncEnvelope): SyncEnvelope {
  const preferA = a.updatedAt >= b.updatedAt;
  return {
    payload:   mergePayloads(a.payload, b.payload, preferA),
    updatedAt: preferA ? a.updatedAt : b.updatedAt,
  };
}
