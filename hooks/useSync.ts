'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from 'next-auth/react';
import { subscribeToStorage } from '@/lib/storage';
import {
  readLocalPayload, applyPayload, readLocalStamp, writeLocalStamp,
} from '@/lib/sync/local';
import type { SyncEnvelope } from '@/lib/sync/types';

export type SyncPhase =
  | 'signed-out'   // nothing to sync against
  | 'disabled'     // deployment has no database configured
  | 'idle'
  | 'syncing'
  | 'synced'
  | 'error';

export interface SyncStatus {
  phase:        SyncPhase;
  lastSyncedAt: string | null;
  message:      string | null;
  /** Studied words in the snapshot the server last returned. */
  syncedWords:  number | null;
  syncNow:      () => void;
}

/** Long enough that a flashcard run is one upload, short enough to feel live. */
const DEBOUNCE_MS = 3000;

/**
 * Keep this device's study data in step with the account's.
 *
 * A single POST does both halves of a sync: the server merges what it holds
 * with what it is sent and returns the result, so there is no window where one
 * device has uploaded but not yet downloaded. Everything is driven off
 * `subscribeToStorage`, the same channel the UI already re-renders from, so no
 * screen needs to know sync exists.
 */
export function useSync(): SyncStatus {
  const { status } = useSession();
  const [phase, setPhase]               = useState<SyncPhase>('idle');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [message, setMessage]           = useState<string | null>(null);
  // Surfaced in the UI: without it, a sync that succeeds but carries nothing
  // looks identical to one that carries everything, which makes a report of
  // "it is not syncing" impossible to act on.
  const [syncedWords, setSyncedWords]   = useState<number | null>(null);

  // Serialised local data as of the last sync, to tell a real edit apart from
  // the writes this hook makes itself.
  const fingerprint = useRef<string | null>(null);
  const applying    = useRef(false);
  const running     = useRef(false);
  const queued      = useRef(false);

  const run = useCallback(async () => {
    if (running.current) {
      // Something changed mid-flight; fold it into the run already in progress.
      queued.current = true;
      return;
    }
    running.current = true;

    try {
      do {
        queued.current = false;
        setPhase('syncing');
        setMessage(null);

        const envelope: SyncEnvelope = {
          payload:   readLocalPayload(),
          updatedAt: readLocalStamp(),
        };

        let res: Response;
        try {
          res = await fetch('/api/sync', {
            method:  'POST',
            headers: { 'Content-Type': 'application/json' },
            body:    JSON.stringify(envelope),
          });
        } catch {
          // Offline, or the request was cut short. The next edit or tab focus retries.
          setPhase('error');
          setMessage('オフラインのようです。接続が戻ったら再試行します。');
          return;
        }

        if (res.status === 401) { setPhase('signed-out'); return; }
        if (res.status === 503) { setPhase('disabled');   return; }
        if (!res.ok) {
          const body = await res.json().catch(() => null) as { error?: string } | null;
          setPhase('error');
          setMessage(body?.error ?? `同期に失敗しました (${res.status})`);
          return;
        }

        const { snapshot } = await res.json() as { snapshot: SyncEnvelope };
        applying.current = true;
        try {
          await applyPayload(snapshot.payload);
          writeLocalStamp(snapshot.updatedAt);
        } finally {
          applying.current = false;
        }

        fingerprint.current = JSON.stringify(readLocalPayload());
        setSyncedWords(Object.keys(snapshot.payload.cards).length);
        setLastSyncedAt(new Date().toISOString());
        setPhase('synced');
      } while (queued.current);
    } finally {
      running.current = false;
    }
  }, []);

  // First sync after sign-in. Deferred by a tick so the state change lands
  // after hydration rather than during it.
  useEffect(() => {
    if (status !== 'authenticated') return;
    const t = setTimeout(() => { void run(); }, 0);
    return () => clearTimeout(t);
  }, [status, run]);

  // Local edits: debounce, then push.
  useEffect(() => {
    if (status !== 'authenticated') return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const unsubscribe = subscribeToStorage(() => {
      if (applying.current) return;
      const next = JSON.stringify(readLocalPayload());
      if (next === fingerprint.current) return;   // a device-only setting changed
      fingerprint.current = next;
      writeLocalStamp(new Date().toISOString());
      clearTimeout(timer);
      timer = setTimeout(() => { void run(); }, DEBOUNCE_MS);
    });

    return () => { clearTimeout(timer); unsubscribe(); };
  }, [status, run]);

  // Coming back to the tab is the moment the other device's work should appear.
  useEffect(() => {
    if (status !== 'authenticated') return;
    const onVisible = () => { if (!document.hidden) void run(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
    };
  }, [status, run]);

  const syncNow = useCallback(() => { void run(); }, [run]);

  return {
    phase: status === 'unauthenticated' ? 'signed-out' : phase,
    lastSyncedAt,
    message,
    syncedWords,
    syncNow,
  };
}
