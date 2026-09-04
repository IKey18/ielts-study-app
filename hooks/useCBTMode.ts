'use client';
import { useCallback } from 'react';
import { KEYS } from '@/lib/storage';
import { useLocalStorage } from './useLocalStorage';

/** CBT (exam-style) colour scheme toggle, persisted across sessions and tabs. */
export function useCBTMode() {
  const [cbt, setCbt] = useLocalStorage<boolean>(KEYS.cbtMode, false);
  const toggle = useCallback(() => setCbt(prev => !prev), [setCbt]);
  return { cbt, toggle };
}
