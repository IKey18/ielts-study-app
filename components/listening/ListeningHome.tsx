'use client';
import type { ListeningSection, ListeningTestSet } from '@/types';
import { Card, SectionLabel } from '@/components/ui';
import { getTotalQuestions } from '@/data/listening';

function fmt(secs: number) {
  return `${Math.floor(secs / 60)}分`;
}

interface Props {
  sections:   ListeningSection[];
  testSets:   ListeningTestSet[];
  onPractice: (s: ListeningSection) => void;
  onFullTest: (t: ListeningTestSet) => void;
}

const SECTION_TYPE_LABEL: Record<string, string> = {
  '1': '日常会話 · フォーム記入',
  '2': 'モノローグ · 選択 + ノート',
  '3': 'グループ討論 · 選択問題',
  '4': '大学講義 · ノート記入',
  '5': '日常会話 · フォーム記入',
  '6': 'モノローグ · 選択 + ノート',
  '7': 'グループ討論 · 選択問題',
  '8': '大学講義 · ノート記入',
};

export function ListeningHome({ sections, testSets, onPractice, onFullTest }: Props) {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <SectionLabel>Listening</SectionLabel>
        <h1 className="text-2xl font-ui font-bold text-ink mt-1 mb-6">演習を選択</h1>

        {/* Section practice */}
        <section className="mb-8">
          <h2 className="text-[13px] font-ui font-semibold text-ink-soft uppercase tracking-wide mb-3">
            セクション演習
          </h2>
          <div className="space-y-2">
            {sections.map(sec => (
              <button key={sec.id} onClick={() => onPractice(sec)} className="w-full text-left">
                <Card className="p-4 hover:border-border-strong transition-colors">
                  <div className="flex items-start gap-4">
                    <span className="text-[11px] font-mono text-ink-faint w-6 shrink-0 pt-0.5">S{sec.id}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-ui font-semibold text-ink">{sec.title}</p>
                      <p className="text-[11px] font-ui text-ink-faint mt-0.5 truncate">{sec.context}</p>
                      <p className="text-[11px] font-ui text-ink-faint mt-0.5">{SECTION_TYPE_LABEL[String(sec.id)]}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[12px] font-mono text-ink-soft">{getTotalQuestions(sec)}問</p>
                      <p className="text-[11px] font-ui text-ink-faint mt-0.5">{fmt(sec.timeLimit)}</p>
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
            フルテスト（本番 CBT 形式 · 40分）
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {testSets.map(t => {
              const total = t.sections.reduce((s, sec) => s + getTotalQuestions(sec), 0);
              return (
                <button key={t.id} onClick={() => onFullTest(t)}>
                  <Card className="p-4 text-center hover:border-border-strong transition-colors h-full">
                    <p className="text-[22px] font-mono font-bold text-ink mb-1">{t.label}</p>
                    <p className="text-[11px] font-ui text-ink-faint">{total}問</p>
                    <p className="text-[10px] font-ui text-ink-faint">Section {t.sections.length}本</p>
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
