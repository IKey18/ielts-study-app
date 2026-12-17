'use client';
import { useState } from 'react';
import type { WritingHistoryEntry } from '@/types';
import { KEYS } from '@/lib/storage';
import { writingBand, writingBandText } from '@/lib/skillScores';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { SampleLink } from '@/components/samples/SampleLink';
import { WritingFeedbackPanel } from './WritingFeedbackPanel';

const EMPTY: WritingHistoryEntry[] = [];

function fmtDate(iso: string) {
  const d = new Date(iso);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

function bandColor(b: number) {
  if (b >= 7.5) return 'text-success bg-success/10';
  if (b >= 6.5) return 'text-blue-600 bg-blue-50';
  if (b >= 5.5) return 'text-yellow-600 bg-yellow-50';
  return 'text-red-500 bg-red-50';
}

export function WritingHistory() {
  const [entries, setEntries] = useLocalStorage<WritingHistoryEntry[]>(KEYS.writingHistory, EMPTY);
  const [expanded, setExpanded] = useState<string | null>(null);

  function handleDelete(id: string) {
    setEntries(prev => prev.filter(e => e.id !== id));
    if (expanded === id) setExpanded(null);
  }

  if (entries.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-[32px] mb-3">📝</p>
        <p className="text-[14px] font-ui font-semibold text-ink">履歴なし</p>
        <p className="text-[12px] font-jp text-ink-faint mt-1">Writing 演習を完了すると自動的に保存されます</p>
        <SampleLink className="mt-8" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map(entry => (
        <div key={entry.id} className="bg-surface border border-border rounded-2xl overflow-hidden">
          {/* Header row */}
          <button
            className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-surface-alt transition-colors"
            onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
          >
            <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-lg shrink-0 ${bandColor(writingBand(entry.feedback))}`}>
              {writingBandText(entry.feedback)}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-ui font-semibold text-ink truncate">{entry.taskLabel}</p>
              <p className="text-[11px] font-ui text-ink-faint">
                {entry.taskType === 'task1' ? 'Task 1' : 'Task 2'} · {fmtDate(entry.date)} · {entry.wordCount}語{!entry.feedback.examiner && ' · 補正前の点'}
              </p>
            </div>
            <span className="text-ink-faint text-[12px] shrink-0">{expanded === entry.id ? '▲' : '▼'}</span>
          </button>

          {/* Expanded content */}
          {expanded === entry.id && (
            <div className="border-t border-border px-4 py-4 space-y-4">
              {/* Essay */}
              <div>
                <p className="text-[10px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-2">あなたの解答</p>
                <div className="bg-surface-alt rounded-xl p-3 max-h-40 overflow-y-auto">
                  <p className="text-[12px] font-en text-ink leading-relaxed whitespace-pre-wrap">{entry.answer}</p>
                </div>
              </div>

              {/* Feedback */}
              <WritingFeedbackPanel feedback={entry.feedback} />

              {/* Delete */}
              <div className="flex justify-end">
                <button
                  onClick={() => handleDelete(entry.id)}
                  className="text-[11px] font-ui text-ink-faint hover:text-red-500 transition-colors"
                >
                  この記録を削除
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
