'use client';
import { useRef, useEffect } from 'react';

/**
 * Keeps a ref pointing at the latest value without writing to it during render.
 *
 * Assigning `ref.current` in the render body violates React's purity rules
 * (it makes render observable to concurrent renders that are later discarded).
 * Assigning inside an effect is safe: effects only run for committed renders.
 *
 * Use this when a long-lived callback — a `setInterval` tick, an event listener
 * registered once on mount — needs to reach the newest props/state without
 * being torn down and re-created on every change.
 */
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}
