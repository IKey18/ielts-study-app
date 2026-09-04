'use client';
import type { PhraseCategory } from '@/types';
import { useAudio } from '@/hooks/useAudio';

interface Props {
  phrases: PhraseCategory[];
  onBack:  () => void;
}

export function PhraseList({ phrases, onBack }: Props) {
  const { play, stop, playing } = useAudio(0.9);

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <button onClick={() => { stop(); onBack(); }} className="text-[13px] font-ui text-ink-faint hover:text-ink mb-6 flex items-center gap-1">
          ← Speaking
        </button>
        <h2 className="text-[18px] font-ui font-bold text-ink mb-1">フレーズ集</h2>
        <p className="text-[12px] font-jp text-ink-faint mb-6">クリックで TTS 読み上げ</p>

        <div className="space-y-6">
          {phrases.map(cat => (
            <div key={cat.cat} className="bg-surface border border-border rounded-2xl p-5">
              <p className="text-[11px] font-ui font-bold uppercase tracking-wide text-ink-faint mb-3">{cat.cat}</p>
              <ul className="space-y-2">
                {cat.items.map(item => (
                  <li key={item}>
                    <button onClick={() => play(item)}
                      className="w-full text-left text-[13px] font-en text-ink leading-relaxed hover:text-cbt-blue transition-colors px-1"
                    >
                      {item}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {playing && (
          <div className="fixed bottom-6 right-6">
            <button onClick={stop} className="px-4 py-2 bg-danger text-white rounded-xl text-[13px] font-ui font-semibold shadow-pop hover:opacity-90">
              ■ 停止
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
