'use client';
import type { Passage, ReadingTestSet } from '@/types';
import { Card, SectionLabel } from '@/components/ui';
import { getTotalQuestions } from '@/data/reading';

function fmt(secs: number) {
  return `${Math.floor(secs / 60)}分`;
}

interface Props {
  passages:  Passage[];
  testSets:  ReadingTestSet[];
  onPractice: (p: Passage) => void;
  onFullTest: (t: ReadingTestSet) => void;
}

export function ReadingHome({ passages, testSets, onPractice, onFullTest }: Props) {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <SectionLabel>Reading</SectionLabel>
        <h1 className="text-2xl font-ui font-bold text-ink mt-1 mb-6">演習を選択</h1>

        {/* Practice passages */}
        <section className="mb-8">
          <h2 className="text-[13px] font-ui font-semibold text-ink-soft uppercase tracking-wide mb-3">
            パッセージ演習
          </h2>
          <div className="space-y-2">
            {passages.map((p, i) => (
              <button
                key={p.id}
                onClick={() => onPractice(p)}
                className="w-full text-left"
              >
                <Card className="p-4 hover:border-border-strong transition-colors">
                  <div className="flex items-start gap-4">
                    <span className="text-[11px] font-mono text-ink-faint w-6 shrink-0 pt-0.5">
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-ui font-semibold text-ink truncate">{p.title}</p>
                      <p className="text-[12px] font-ui text-ink-faint mt-0.5">{p.topic}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[12px] font-mono text-ink-soft">{getTotalQuestions(p)}問</p>
                      <p className="text-[11px] font-ui text-ink-faint mt-0.5">{fmt(p.timeLimit)}</p>
                    </div>
                  </div>
                </Card>
              </button>
            ))}
          </div>
        </section>

        {/* Full tests */}
        <section>
          <h2 className="text-[13px] font-ui font-semibold text-ink-soft uppercase tracking-wide mb-3">
            フルテスト（本番 CBT 形式 · 60分）
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {testSets.map(t => {
              const total = t.passages.reduce((s, p) => s + getTotalQuestions(p), 0);
              return (
                <button key={t.id} onClick={() => onFullTest(t)}>
                  <Card className="p-4 text-center hover:border-border-strong transition-colors h-full">
                    <p className="text-[22px] font-mono font-bold text-ink mb-1">{t.label}</p>
                    <p className="text-[11px] font-ui text-ink-faint">{total}問</p>
                    <p className="text-[10px] font-ui text-ink-faint">Passage {t.passages.length}本</p>
                  </Card>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
