'use client';
import { createContext, useContext } from 'react';
import { useSync, type SyncStatus } from '@/hooks/useSync';

/**
 * Runs the one and only sync loop for the app.
 *
 * `useSync` owns timers, listeners and an in-flight guard, so mounting it twice
 * would mean two devices' worth of traffic from one browser. Mounting it here
 * and passing the status down through context keeps that to one, and lets
 * Settings show progress without starting a second loop.
 */
const SyncContext = createContext<SyncStatus | null>(null);

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const status = useSync();
  return <SyncContext.Provider value={status}>{children}</SyncContext.Provider>;
}

/** Null outside the provider — screens that do not care simply do not ask. */
export function useSyncStatus(): SyncStatus | null {
  return useContext(SyncContext);
}
