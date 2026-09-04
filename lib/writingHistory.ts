'use client';
import type { WritingHistoryEntry } from '@/types';
import { readStorage, writeStorage, KEYS } from './storage';

/** Newest first; older entries beyond this are dropped to bound localStorage. */
const MAX_ENTRIES = 50;

/**
 * Append a graded essay to the history.
 *
 * Reading happens through `useLocalStorage` in components, so this module only
 * covers the write side. The write notifies subscribers, which is why a new
 * grade shows up on Stats and Dashboard without a reload.
 */
export function saveEntry(entry: WritingHistoryEntry): void {
  const history = readStorage<WritingHistoryEntry[]>(KEYS.writingHistory, []);
  writeStorage(KEYS.writingHistory, [entry, ...history].slice(0, MAX_ENTRIES));
}
