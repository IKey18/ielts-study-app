import type { CardProgress, SyncEnvelope, SyncPayload } from './types';
import type { CardState, SkillScore, SkillScoreStore, UserProfile } from '@/types';

/**
 * Shape-check a snapshot arriving from a client.
 *
 * The data only ever travels back to the account that sent it, so this is not a
 * trust boundary in the usual sense. It is a correctness one: a malformed
 * payload merged into storage would corrupt the snapshot for every other device
 * on the account, and the merge helpers assume the shapes below. Anything that
 * does not typecheck is rejected whole rather than partially repaired.
 */

const CARD_STATES: CardState[] = ['new', 'learning', 'review', 'mastered'];

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/** `YYYY-MM-DD`, the format every date in the app is stored and compared in. */
function isDateStr(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

function parseCard(v: unknown): CardProgress | null {
  if (!isObject(v)) return null;
  const { state, ease, interval, due, reps, lapses } = v;
  if (typeof state !== 'string' || !CARD_STATES.includes(state as CardState)) return null;
  if (!isFiniteNumber(ease) || !isFiniteNumber(interval)) return null;
  if (!isFiniteNumber(reps) || !isFiniteNumber(lapses)) return null;
  if (reps < 0 || lapses < 0) return null;
  if (!isDateStr(due)) return null;
  return { state: state as CardState, ease, interval, due, reps, lapses };
}

function parseCards(v: unknown): Record<string, CardProgress> | null {
  if (!isObject(v)) return null;
  const out: Record<string, CardProgress> = {};
  for (const [id, raw] of Object.entries(v)) {
    const card = parseCard(raw);
    if (!card) return null;
    out[id] = card;
  }
  return out;
}

function parseProfile(v: unknown): UserProfile | null {
  if (!isObject(v)) return null;
  if (!isFiniteNumber(v.streak) || !isFiniteNumber(v.doneToday)) return null;
  if (typeof v.lastStudyDate !== 'string') return null;
  if (!Array.isArray(v.dailyLog)) return null;
  for (const e of v.dailyLog) {
    if (!isObject(e) || !isDateStr(e.date) || !isFiniteNumber(e.words)) return null;
  }
  // Remaining fields are plain settings the UI already guards; trust them.
  return v as unknown as UserProfile;
}

function parseSkillList(v: unknown, skill: SkillScore['skill']): SkillScore[] | null {
  if (!Array.isArray(v)) return null;
  for (const s of v) {
    if (!isObject(s) || s.skill !== skill) return null;
    if (!isDateStr(s.date)) return null;
    if (!isFiniteNumber(s.correct) || !isFiniteNumber(s.total)) return null;
    if (typeof s.band !== 'string') return null;
    if (s.testType !== 'practice' && s.testType !== 'fulltest') return null;
  }
  return v as SkillScore[];
}

function parseSkillScores(v: unknown): SkillScoreStore | null {
  if (!isObject(v)) return null;
  const reading   = parseSkillList(v.reading, 'reading');
  const listening = parseSkillList(v.listening, 'listening');
  if (!reading || !listening) return null;
  return { reading, listening };
}

/** History entries only need an id and a date for the merge to be correct. */
function parseHistory<T>(v: unknown): T[] | null {
  if (!Array.isArray(v)) return null;
  for (const e of v) {
    if (!isObject(e) || typeof e.id !== 'string' || typeof e.date !== 'string') return null;
  }
  return v as T[];
}

export function parsePayload(v: unknown): SyncPayload | null {
  if (!isObject(v)) return null;
  const cards           = parseCards(v.cards);
  const profile         = parseProfile(v.profile);
  const skillScores     = parseSkillScores(v.skillScores);
  const writingHistory  = parseHistory<SyncPayload['writingHistory'][number]>(v.writingHistory);
  const speakingHistory = parseHistory<SyncPayload['speakingHistory'][number]>(v.speakingHistory);
  if (!cards || !profile || !skillScores || !writingHistory || !speakingHistory) return null;
  return { cards, profile, skillScores, writingHistory, speakingHistory };
}

export function parseEnvelope(v: unknown): SyncEnvelope | null {
  if (!isObject(v)) return null;
  if (typeof v.updatedAt !== 'string' || Number.isNaN(Date.parse(v.updatedAt))) return null;
  const payload = parsePayload(v.payload);
  if (!payload) return null;
  return { payload, updatedAt: new Date(v.updatedAt).toISOString() };
}
