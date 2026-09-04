'use client';
import type { SpeakingHistoryEntry } from '@/types';
import { readStorage, writeStorage, KEYS } from './storage';

/** Newest first; older entries beyond this are dropped to bound localStorage. */
const MAX_ENTRIES = 50;

/**
 * Append a graded speaking answer to the history.
 *
 * Reading happens through `useLocalStorage` in components, so this module only
 * covers the write side. The write notifies subscribers, which is why a new
 * grade shows up on Stats and Dashboard without a reload.
 */
export function saveSpeakingEntry(entry: SpeakingHistoryEntry): void {
  const history = readStorage<SpeakingHistoryEntry[]>(KEYS.speakingHistory, []);
  writeStorage(KEYS.speakingHistory, [entry, ...history].slice(0, MAX_ENTRIES));
}
