'use client';
import { useCallback, useSyncExternalStore } from 'react';
import { subscribeToStorage, readStorage, writeStorage } from '@/lib/storage';

/**
 * Reactive, SSR-safe binding to one localStorage key.
 *
 * Reading through `useSyncExternalStore` (rather than hydrating with a
 * `useEffect` + `setState`) means no cascading render on mount, no flash of
 * default state, and writes from another tab update this component too.
 *
 * During SSR and the very first client render the `fallback` is returned, so
 * server and client markup match; React then re-renders with the stored value.
 */
export function useLocalStorage<T>(key: string, fallback: T) {
  const value = useSyncExternalStore(
    subscribeToStorage,
    () => readStorage<T>(key, fallback),
    () => fallback,
  );

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === 'function'
          ? (next as (prev: T) => T)(readStorage<T>(key, fallback))
          : next;
      writeStorage(key, resolved);
    },
    [key, fallback],
  );

  return [value, setValue] as const;
}

/**
 * True once the component has hydrated on the client.
 * Useful for gating browser-only UI without a `useEffect` + `setState` pair.
 */
const subscribeNever = () => () => {};
export function useIsHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}
