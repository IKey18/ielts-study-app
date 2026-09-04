'use client';
import { useState } from 'react';
import type { SpeakingTopic, SpeakingCueCard } from '@/types';
import { SPEAKING_DATA, SPEAKING_PHRASES } from '@/data/speaking';
import { SpeakingHome  } from '@/components/speaking/SpeakingHome';
import { Part1Practice } from '@/components/speaking/Part1Practice';
import { Part2Practice } from '@/components/speaking/Part2Practice';
import { Part3Practice } from '@/components/speaking/Part3Practice';
import { PhraseList    } from '@/components/speaking/PhraseList';

type View =
  | { mode: 'home' }
  | { mode: 'part1'; topic: SpeakingTopic }
  | { mode: 'part2'; card:  SpeakingCueCard }
  | { mode: 'part3'; topic: SpeakingTopic }
  | { mode: 'phrases' };

export default function SpeakingPage() {
  const [view, setView] = useState<View>({ mode: 'home' });

  if (view.mode === 'home') {
    return (
      <SpeakingHome
        data={SPEAKING_DATA}
        onPart1={t => setView({ mode: 'part1', topic: t })}
        onPart2={c => setView({ mode: 'part2', card: c })}
        onPart3={t => setView({ mode: 'part3', topic: t })}
        onPhrases={() => setView({ mode: 'phrases' })}
      />
    );
  }

  if (view.mode === 'part1') return <Part1Practice topic={view.topic} onBack={() => setView({ mode: 'home' })} />;
  if (view.mode === 'part2') return <Part2Practice card={view.card}   onBack={() => setView({ mode: 'home' })} />;
  if (view.mode === 'part3') return <Part3Practice topic={view.topic} onBack={() => setView({ mode: 'home' })} />;
  if (view.mode === 'phrases') return <PhraseList phrases={SPEAKING_PHRASES} onBack={() => setView({ mode: 'home' })} />;

  return null;
}
