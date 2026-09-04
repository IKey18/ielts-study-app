'use client';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

/**
 * Dark-mode preference: an explicit choice in localStorage, otherwise the OS
 * setting. Stored as the raw strings `"dark"` / `"light"` (not JSON) because
 * the inline no-flash script in the document head reads the same key before
 * React boots.
 */
const KEY = 'theme';

function subscribe(onChange: () => void) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onChange);
  window.addEventListener('storage', onChange);
  return () => {
    media.removeEventListener('change', onChange);
    window.removeEventListener('storage', onChange);
  };
}

function getSnapshot(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'dark')  return true;
    if (saved === 'light') return false;
  } catch {
    // storage unavailable — fall back to the OS preference
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function useDarkMode() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, () => false);

  // Keep the <html> class in sync with whatever the store currently reports.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const toggle = useCallback(() => {
    try {
      localStorage.setItem(KEY, dark ? 'light' : 'dark');
    } catch {
      // ignore
    }
    // No 'storage' event fires in the tab that wrote, so nudge subscribers.
    window.dispatchEvent(new StorageEvent('storage', { key: KEY }));
  }, [dark]);

  return { dark, toggle };
}
