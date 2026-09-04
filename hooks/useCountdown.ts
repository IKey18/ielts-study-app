'use client';
import { useState, useEffect, useRef, useCallback, useSyncExternalStore } from 'react';
import { useLatest } from './useLatest';

/**
 * Countdown timer shared by every timed practice screen.
 *
 * - `enabled: false` freezes the timer (used when a parent full-test owns the
 *   clock and this screen only displays it).
 * - `onExpire` fires exactly once when the countdown reaches zero. It is read
 *   through a ref, so passing an inline arrow does not restart the interval.
 *
 * The state updater stays pure — expiry is detected in a separate effect rather
 * than by calling `onExpire` inside `setState`, which React may invoke twice.
 */
export function useCountdown(totalSecs: number, onExpire: () => void, enabled = true) {
  const [remaining, setRemaining] = useState(totalSecs);
  const onExpireRef = useLatest(onExpire);
  const firedRef    = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const t = setInterval(() => {
      setRemaining(r => (r <= 0 ? 0 : r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || remaining > 0 || firedRef.current) return;
    firedRef.current = true;
    onExpireRef.current();
  }, [remaining, enabled, onExpireRef]);

  return remaining;
}

/**
 * Tracks wall-clock time since mount and reports it in whole seconds.
 *
 * The start timestamp is captured in an effect rather than during render, since
 * `Date.now()` is impure and a discarded render would otherwise skew the clock.
 */
export function useElapsed() {
  const startRef = useRef(0);
  useEffect(() => {
    startRef.current = Date.now();
  }, []);
  return useCallback(
    () => (startRef.current === 0 ? 0 : Math.round((Date.now() - startRef.current) / 1000)),
    [],
  );
}

/* ── Current time as an external store ───────────────────────── */

/**
 * The wall clock is external state, so it is read through `useSyncExternalStore`
 * rather than `Date.now()` during render. The snapshot is bucketed to the minute
 * so it stays referentially stable between ticks, and the server snapshot is 0
 * so SSR and the first client render agree.
 */
const MINUTE_MS = 60_000;

function subscribeToClock(onChange: () => void) {
  const id = setInterval(onChange, MINUTE_MS);
  return () => clearInterval(id);
}
const clockSnapshot       = () => Math.floor(Date.now() / MINUTE_MS);
const clockServerSnapshot = () => 0;

/** Current time in whole minutes since the epoch; `0` during SSR / first paint. */
export function useNowMinutes(): number {
  return useSyncExternalStore(subscribeToClock, clockSnapshot, clockServerSnapshot);
}

/**
 * Whole days from now until an ISO date (`YYYY-MM-DD`), never negative.
 * Returns `null` for an empty or invalid date, and during SSR / first paint.
 */
export function useDaysUntil(targetDate: string | undefined | null): number | null {
  const nowMinutes = useNowMinutes();
  if (!targetDate || nowMinutes === 0) return null;
  const target = new Date(targetDate).getTime();
  if (Number.isNaN(target)) return null;
  return Math.max(0, Math.ceil((target - nowMinutes * MINUTE_MS) / 86_400_000));
}
