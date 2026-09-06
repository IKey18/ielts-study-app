'use client';

/**
 * localStorage as a subscribable external store.
 *
 * React needs three things to read browser storage safely:
 *   1. a snapshot that is referentially stable between renders (otherwise
 *      `useSyncExternalStore` re-renders forever),
 *   2. a way to be told when the value changed — including from another tab,
 *   3. a server snapshot, so SSR and the first client render agree.
 *
 * `snapshotCache` provides (1): a parsed value is kept until something writes
 * to that key, so repeated reads return the identical object.
 */

const listeners     = new Set<() => void>();
const snapshotCache = new Map<string, unknown>();

function emit() {
  listeners.forEach(fn => fn());
}

/** Subscribe to changes for any key, including writes from other tabs. */
export function subscribeToStorage(onChange: () => void): () => void {
  listeners.add(onChange);

  // Another tab wrote to localStorage — drop our cache so the next read re-parses.
  const onStorageEvent = (e: StorageEvent) => {
    if (e.key === null) snapshotCache.clear();
    else snapshotCache.delete(e.key);
    onChange();
  };
  window.addEventListener('storage', onStorageEvent);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorageEvent);
  };
}

/**
 * Read and parse a key, memoized until the next write.
 * `fallback` is returned when the key is absent or holds invalid JSON.
 */
export function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  if (snapshotCache.has(key)) return snapshotCache.get(key) as T;

  let value = fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw !== null) value = JSON.parse(raw) as T;
  } catch {
    // Unparseable or storage unavailable (private mode) — fall through.
  }
  snapshotCache.set(key, value);
  return value;
}

/** Write a key and notify every subscriber in this tab. */
export function writeStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  snapshotCache.set(key, value);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded — the in-memory cache still holds the value for this session.
  }
  emit();
}

/** Remove a key and notify subscribers. */
export function removeStorage(key: string): void {
  if (typeof window === 'undefined') return;
  snapshotCache.delete(key);
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
  emit();
}

/**
 * Backwards-compatible facade. Prefer `useLocalStorage` in components so reads
 * stay reactive; this is for call sites outside React (plain helper modules).
 */
export const LS = {
  get: readStorage,
  set: writeStorage,
};

export const KEYS = {
  // The theme lives under the bare 'theme' key, read directly by useDarkMode and
  // by the no-flash script in the document head; it deliberately has no entry here.
  onboarded:       'ielts_onboarded',
  user:            'ielts_user',
  cards:           'ielts_cards',
  skillScores:     'ielts_skill_scores',
  cbtMode:         'ielts_cbt_mode',
  writingHistory:  'ielts_writing_history',
  speakingHistory: 'ielts_speaking_history',
  syncMeta:        'ielts_sync_meta',
} as const;
