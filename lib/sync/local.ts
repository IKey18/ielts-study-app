'use client';
import type {
  VocabCard, UserProfile, SkillScoreStore,
  WritingHistoryEntry, SpeakingHistoryEntry,
} from '@/types';
import { readStorage, writeStorage, KEYS } from '@/lib/storage';
import { DEFAULT_USER, initCards } from '@/hooks/useVocabStore';
import type { CardProgress, SyncPayload } from './types';

const EMPTY_SCORES: SkillScoreStore = { reading: [], listening: [] };

/**
 * A device that has never synced must not overwrite the account's settings
 * with its defaults, so its snapshot is dated at the epoch: every stored
 * snapshot is newer, and the merge keeps the real values.
 */
export const NEVER_SYNCED = '1970-01-01T00:00:00.000Z';

function cardKey(card: VocabCard): string {
  return card.word.toLowerCase();
}

/** Collect the parts of local storage worth carrying between devices. */
export function readLocalPayload(): SyncPayload {
  const cards: Record<string, CardProgress> = {};
  for (const c of readStorage<VocabCard[]>(KEYS.cards, [])) {
    // An ungraded card carries no information the static file doesn't already
    // have, and there are ~2,800 of them — skipping them turns a megabyte-scale
    // upload into a few kilobytes.
    if (c.reps + c.lapses === 0) continue;
    cards[cardKey(c)] = {
      state: c.state, ease: c.ease, interval: c.interval,
      due: c.due, reps: c.reps, lapses: c.lapses,
    };
  }

  return {
    cards,
    profile:         readStorage<UserProfile>(KEYS.user, DEFAULT_USER),
    skillScores:     readStorage<SkillScoreStore>(KEYS.skillScores, EMPTY_SCORES),
    writingHistory:  readStorage<WritingHistoryEntry[]>(KEYS.writingHistory, []),
    speakingHistory: readStorage<SpeakingHistoryEntry[]>(KEYS.speakingHistory, []),
  };
}

/**
 * Write a merged snapshot back into local storage.
 *
 * Writes go through `writeStorage`, so every mounted screen re-renders with the
 * new data — the point of syncing is that the streak and due counts change in
 * front of you, not after a reload.
 */
export async function applyPayload(payload: SyncPayload): Promise<void> {
  const incoming = Object.keys(payload.cards).length;
  if (incoming > 0) {
    // On a device that has not opened the vocabulary yet there is nothing to
    // merge progress into, so build the deck from the static file first.
    let cards = readStorage<VocabCard[]>(KEYS.cards, []);
    if (cards.length === 0) {
      const { RAW_VOCAB } = await import('@/data/vocabulary');
      cards = initCards(RAW_VOCAB);
    }
    writeStorage(KEYS.cards, cards.map(c => {
      const progress = payload.cards[cardKey(c)];
      return progress ? { ...c, ...progress } : c;
    }));
  }

  writeStorage(KEYS.user,            payload.profile);
  writeStorage(KEYS.skillScores,     payload.skillScores);
  writeStorage(KEYS.writingHistory,  payload.writingHistory);
  writeStorage(KEYS.speakingHistory, payload.speakingHistory);
}

/** When this device last changed any synced data. */
export function readLocalStamp(): string {
  return readStorage<{ updatedAt: string }>(KEYS.syncMeta, { updatedAt: NEVER_SYNCED }).updatedAt;
}

export function writeLocalStamp(updatedAt: string): void {
  writeStorage(KEYS.syncMeta, { updatedAt });
}
