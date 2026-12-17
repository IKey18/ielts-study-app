import type { SkillScore, SkillScoreStore, WritingFeedback } from '@/types';
import { readStorage, writeStorage, KEYS } from '@/lib/storage';

/** Only the most recent attempts feed the band average. */
const MAX_PER_SKILL = 10;
const EMPTY: SkillScoreStore = { reading: [], listening: [] };

/**
 * Record a completed Reading or Listening attempt.
 * Components read the store reactively via `useLocalStorage`, so saving here
 * updates Stats and Dashboard without a reload.
 */
export function saveSkillScore(score: SkillScore): void {
  const store = readStorage<SkillScoreStore>(KEYS.skillScores, EMPTY);
  const list  = [...store[score.skill], score].slice(-MAX_PER_SKILL);
  writeStorage(KEYS.skillScores, { ...store, [score.skill]: list });
}

export function avgBand(scores: SkillScore[]): number | null {
  if (scores.length === 0) return null;
  const avg = scores.reduce((s, r) => s + parseFloat(r.band), 0) / scores.length;
  return Math.round(avg * 2) / 2;
}

type WritingBand = Pick<WritingFeedback, 'band' | 'examiner'>;

/** The Writing band to show and average: the examiner estimate, or Claude's own band on older grades. */
export const writingBand = (f: WritingBand) => f.examiner?.band ?? f.band;

/** The same as text. "7.5+" means 7.5 or higher. */
export const writingBandText = (f: WritingBand) => writingBand(f).toFixed(1) + (f.examiner?.orMore ? '+' : '');

/** IELTS-style overall: average of available skill bands, rounded to nearest 0.5 */
export function overallBand(bands: (number | null)[]): number | null {
  const valid = bands.filter((b): b is number => b !== null);
  if (valid.length === 0) return null;
  const avg = valid.reduce((s, b) => s + b, 0) / valid.length;
  return Math.round(avg * 2) / 2;
}
