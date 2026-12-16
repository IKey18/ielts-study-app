'use client';
import type { SpeakingData, SpeakingTopic, SpeakingCueCard } from '@/types';
import { SampleLink } from '@/components/samples/SampleLink';

interface Props {
  data:       SpeakingData;
  onPart1:    (topic: SpeakingTopic)   => void;
  onPart2:    (card:  SpeakingCueCard) => void;
  onPart3:    (topic: SpeakingTopic)   => void;
  onPhrases:  () => void;
}

export function SpeakingHome({ data, onPart1, onPart2, onPart3, onPhrases }: Props) {
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-[22px] font-ui font-bold text-ink mb-1">Speaking</h1>
        <p className="text-[13px] font-jp text-ink-faint mb-8">Part 1–3 練習 + モデル解答 + フレーズ集</p>

        <SampleLink className="mb-8" />

        {/* Part 1 */}
        <Section label="Part 1 — Introduction & Interview（4–5分）" desc="日常的なトピックについて質問に答える">
          {data.part1.map(t => (
            <TopicCard key={t.topicEn} label={t.topicEn} labelJa={t.topic}
              count={`${t.questions.length}問`} onClick={() => onPart1(t)} />
          ))}
        </Section>

        {/* Part 2 */}
        <Section label="Part 2 — Individual Long Turn（3–4分）" desc="キューカードを見て1–2分間スピーチする">
          {data.part2.map(c => (
            <TopicCard key={c.topicEn} label={c.topicEn} labelJa={c.topic}
              count="Cue Card" onClick={() => onPart2(c)} />
          ))}
        </Section>

        {/* Part 3 */}
        <Section label="Part 3 — Two-way Discussion（4–5分）" desc="抽象的・社会的なトピックについてディスカッション">
          {data.part3.map(t => (
            <TopicCard key={t.topicEn} label={t.topicEn} labelJa={t.topic}
              count={`${t.questions.length}問`} onClick={() => onPart3(t)} />
          ))}
        </Section>

        {/* Phrases */}
        <div className="mt-2">
          <button onClick={onPhrases}
            className="w-full text-left bg-surface border border-border rounded-2xl p-4 hover:border-border-strong hover:shadow-card transition-all flex items-center justify-between"
          >
            <div>
              <p className="text-[14px] font-ui font-semibold text-ink">フレーズ集</p>
              <p className="text-[12px] font-ui text-ink-faint mt-0.5">時間稼ぎ・意見表明・比較など5カテゴリ</p>
            </div>
            <span className="text-ink-faint text-[18px]">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ label, desc, children }: { label: string; desc: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-0.5">{label}</p>
      <p className="text-[11px] font-jp text-ink-faint mb-3">{desc}</p>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function TopicCard({ label, labelJa, count, onClick }: {
  label: string; labelJa: string; count: string; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className="w-full text-left bg-surface border border-border rounded-2xl p-4 hover:border-border-strong hover:shadow-card transition-all flex items-center justify-between"
    >
      <div>
        <p className="text-[14px] font-ui font-semibold text-ink">{label}</p>
        <p className="text-[12px] font-jp text-ink-faint mt-0.5">{labelJa}</p>
      </div>
      <span className="text-[11px] font-mono text-ink-faint shrink-0 ml-4">{count}</span>
    </button>
  );
}
