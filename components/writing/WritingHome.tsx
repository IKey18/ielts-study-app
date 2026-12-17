'use client';
import { useState } from 'react';
import type { WritingTask1, WritingTask2, WritingTestSet } from '@/types';
import { SampleLink } from '@/components/samples/SampleLink';
import { WritingHistory } from './WritingHistory';

interface Props {
  task1List:   WritingTask1[];
  task2List:   WritingTask2[];
  testSets:    WritingTestSet[];
  onTask1:     (t: WritingTask1) => void;
  onTask2:     (t: WritingTask2) => void;
  onFullTest:  (s: WritingTestSet) => void;
}

const TYPE_LABEL: Record<string, string> = {
  'Line Graph': '折れ線グラフ',
  'Bar Chart':  '棒グラフ',
  'Pie Chart':  '円グラフ',
  'Table':      'テーブル',
};

export function WritingHome({ task1List, task2List, testSets, onTask1, onTask2, onFullTest }: Props) {
  const [tab, setTab] = useState<'practice' | 'history'>('practice');

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-[22px] font-ui font-bold text-ink mb-1">Writing</h1>
        <p className="text-[13px] font-jp text-ink-faint mb-5">Task 1 / Task 2 練習 + AI採点</p>

        {/* Tab switcher */}
        <div className="flex gap-1 mb-6 bg-surface-alt rounded-xl p-1 w-fit">
          {(['practice', 'history'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-lg text-[12px] font-ui font-semibold transition-colors
                ${tab === t ? 'bg-surface text-ink shadow-sm' : 'text-ink-soft hover:text-ink'}`}
            >
              {t === 'practice' ? '演習' : '履歴'}
            </button>
          ))}
        </div>

        {tab === 'history' ? (
          <WritingHistory />
        ) : (
          <>
            <SampleLink className="mb-8" />

            {/* Task 1 */}
            <section className="mb-8">
              <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">
                Task 1 — Data Description（150語以上 / 20分）
              </p>
              <div className="space-y-3">
                {task1List.map(t => (
                  <button key={t.id} onClick={() => onTask1(t)}
                    className="w-full text-left bg-surface border border-border rounded-2xl p-4 hover:border-border-strong hover:shadow-card transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[14px] font-ui font-semibold text-ink">{t.label}</p>
                        <p className="text-[12px] font-ui text-ink-faint mt-0.5">
                          {t.topic}{TYPE_LABEL[t.topic] ? ` — ${TYPE_LABEL[t.topic]}` : ''}
                        </p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <span className="text-[11px] font-mono font-bold text-success bg-success/10 px-2 py-0.5 rounded-lg">
                          Band {t.modelBand}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Task 2 */}
            <section className="mb-8">
              <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">
                Task 2 — Essay（250語以上 / 40分）
              </p>
              <div className="space-y-3">
                {task2List.map(t => (
                  <button key={t.id} onClick={() => onTask2(t)}
                    className="w-full text-left bg-surface border border-border rounded-2xl p-4 hover:border-border-strong hover:shadow-card transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[14px] font-ui font-semibold text-ink">{t.label}</p>
                        <p className="text-[12px] font-ui text-ink-faint mt-0.5">{t.topic}</p>
                      </div>
                      <div className="text-right shrink-0 ml-4">
                        <span className="text-[11px] font-mono font-bold text-success bg-success/10 px-2 py-0.5 rounded-lg">
                          Band {t.modelBand}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Full Tests */}
            <section>
              <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">
                フルテスト（Task 1 + Task 2 / 60分）
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {testSets.map(s => (
                  <button key={s.id} onClick={() => onFullTest(s)}
                    className="text-left bg-cbt-head text-white rounded-2xl p-4 hover:opacity-90 transition-opacity"
                  >
                    <p className="text-[13px] font-ui font-semibold">Test {['A','B','C'][s.id - 1]}</p>
                    <p className="text-[11px] text-white/70 mt-1">T1: {s.t1.topic}</p>
                    <p className="text-[11px] text-white/70">T2: {s.t2.topic}</p>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
