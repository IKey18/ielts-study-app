export function estimateBand(correct: number, total: number): string {
  if (total <= 0) return '—';
  const scaled = Math.round((correct / total) * 40);
  if (scaled >= 39) return '9.0';
  if (scaled >= 37) return '8.5';
  if (scaled >= 35) return '8.0';
  if (scaled >= 32) return '7.5';
  if (scaled >= 30) return '7.0';
  if (scaled >= 26) return '6.5';
  if (scaled >= 23) return '6.0';
  if (scaled >= 18) return '5.5';
  if (scaled >= 16) return '5.0';
  return '4.5';
}

export function fmt(secs: number): string {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function wc(text: string): number {
  return text.trim() === '' ? 0 : text.trim().split(/\s+/).length;
}

/** Local-timezone YYYY-MM-DD. Use this instead of toISOString() to avoid UTC drift. */
export function todayStr(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
