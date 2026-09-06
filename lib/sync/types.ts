import type {
  CardState, UserProfile, SkillScoreStore,
  WritingHistoryEntry, SpeakingHistoryEntry,
} from '@/types';

/**
 * The per-user half of a `VocabCard`.
 *
 * Everything else on a card — word, meaning, example, synonyms — comes from the
 * static vocabulary file and is identical for every user, so syncing it would
 * push ~1MB over the wire to say nothing. Only the SRS state below actually
 * differs between devices.
 */
export interface CardProgress {
  state:    CardState;
  ease:     number;
  interval: number;
  due:      string;
  reps:     number;
  lapses:   number;
}

/** Everything worth carrying between a user's devices. */
export interface SyncPayload {
  /**
   * Keyed by the lowercased word, and only for cards that have been graded.
   *
   * Not by `id`: ids are the card's position in the static vocabulary file, so
   * adding or reordering a word would silently re-point everyone's progress at
   * a different card. The word is what `initCards` already matches saved
   * progress on, and it survives edits to the data.
   */
  cards:           Record<string, CardProgress>;
  profile:         UserProfile;
  skillScores:     SkillScoreStore;
  writingHistory:  WritingHistoryEntry[];
  speakingHistory: SpeakingHistoryEntry[];
}

/**
 * A payload plus when it last changed. The timestamp only decides plain
 * settings (target band, daily word count, …); study progress is merged on its
 * own evidence, so a stale clock cannot erase work.
 */
export interface SyncEnvelope {
  payload:   SyncPayload;
  updatedAt: string;
}

/** Theme and CBT mode are deliberately absent: they belong to the device. */
export const SYNCED_KEYS = ['cards', 'profile', 'skillScores', 'writingHistory', 'speakingHistory'] as const;
