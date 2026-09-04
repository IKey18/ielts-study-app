'use client';
import type { VocabCard } from '@/types';
import { StatusDot, SectionLabel } from '@/components/ui';
import { useAudio } from '@/hooks/useAudio';

const STATE_LABEL: Record<string, string> = {
  new:      '未学習',
  learning: '学習中',
  review:   '復習',
  mastered: '習得済',
};

interface Props {
  card:   VocabCard;
  onBack: () => void;
}

export function WordDetail({ card, onBack }: Props) {
  const { speakWord } = useAudio();

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-lg mx-auto px-4 py-6">
        {/* Back */}
        <button onClick={onBack} className="flex items-center gap-1.5 text-[13px] font-ui text-ink-faint hover:text-ink mb-6 transition-colors">
          ← 戻る
        </button>

        {/* Word card */}
        <div className="bg-surface border border-border rounded-2xl p-6 mb-4 shadow-card">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-[32px] font-en font-bold text-ink leading-tight">{card.word}</p>
              {card.ipa && <p className="text-[14px] font-mono text-ink-faint mt-0.5">{card.ipa}</p>}
              {card.pos && <p className="text-[12px] font-ui text-ink-faint">{card.pos}</p>}
            </div>
            <button
              onClick={() => speakWord(card.word)}
              className="p-2 rounded-lg bg-surface-alt text-ink-soft hover:text-ink transition-colors"
            >
              🔊
            </button>
          </div>

          <p className="text-[22px] font-jp font-semibold text-ink mb-4">{card.meaning}</p>

          {/* Synonyms */}
          {card.synonyms.length > 0 && (
            <div className="mb-4">
              <SectionLabel>Synonyms</SectionLabel>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[...new Set(card.synonyms)].map((s, i) => (
                  <span key={`${s}-${i}`} className="px-2.5 py-1 bg-surface-alt border border-border rounded-full text-[12px] font-en text-ink-soft">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Collocations */}
          {card.collocations.length > 0 && (
            <div className="mb-4">
              <SectionLabel>Collocations</SectionLabel>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[...new Set(card.collocations)].map((c, i) => (
                  <span key={`${c}-${i}`} className="px-2.5 py-1 bg-warm/10 border border-warm/30 rounded-full text-[12px] font-en text-ink-soft">{c}</span>
                ))}
              </div>
            </div>
          )}

          {/* Example */}
          {card.example && (
            <div className="pt-4 border-t border-border">
              <SectionLabel>Example</SectionLabel>
              <p className="text-[13px] font-en text-ink leading-relaxed mt-2">{card.example}</p>
              {card.example_ja && <p className="text-[12px] font-jp text-ink-faint mt-1">{card.example_ja}</p>}
            </div>
          )}

          {/* Note */}
          {card.note && (
            <div className="mt-3 p-3 bg-surface-alt rounded-lg">
              <p className="text-[12px] font-jp text-ink-soft">{card.note}</p>
            </div>
          )}
        </div>

        {/* SRS info */}
        <div className="bg-surface border border-border rounded-xl px-5 py-4">
          <SectionLabel>学習状態</SectionLabel>
          <div className="flex items-center gap-3 mt-2">
            <StatusDot state={card.state} />
            <span className="text-[13px] font-ui text-ink">{STATE_LABEL[card.state]}</span>
            <span className="ml-auto text-[12px] font-mono text-ink-faint">
              次回: {card.due}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-3">
            {[
              ['復習回数', card.reps],
              ['インターバル', `${Math.round(card.interval)}日`],
              ['ミス数', card.lapses],
            ].map(([label, val]) => (
              <div key={label as string} className="text-center">
                <p className="font-mono font-semibold text-ink">{val}</p>
                <p className="text-[10px] font-jp text-ink-faint">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
