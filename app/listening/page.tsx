'use client';
import { useState } from 'react';
import type { ListeningSection, ListeningTestSet } from '@/types';
import { SECTIONS, TEST_SETS } from '@/data/listening';
import { ListeningHome }     from '@/components/listening/ListeningHome';
import { ListeningSession }  from '@/components/listening/ListeningSession';
import { ListeningResult }   from '@/components/listening/ListeningResult';
import { ListeningFullTest } from '@/components/listening/ListeningFullTest';

type View =
  | { mode: 'home' }
  | { mode: 'practice'; section: ListeningSection }
  | { mode: 'practice-result'; section: ListeningSection; answers: Record<number, string>; secs: number }
  | { mode: 'fulltest'; testSet: ListeningTestSet };

export default function ListeningPage() {
  const [view, setView] = useState<View>({ mode: 'home' });

  if (view.mode === 'home') {
    return (
      <ListeningHome
        sections={SECTIONS}
        testSets={TEST_SETS}
        onPractice={s => setView({ mode: 'practice', section: s })}
        onFullTest={t => setView({ mode: 'fulltest', testSet: t })}
      />
    );
  }

  if (view.mode === 'practice') {
    return (
      <ListeningSession
        section={view.section}
        onComplete={(answers, secs) =>
          setView({ mode: 'practice-result', section: view.section, answers, secs })
        }
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  if (view.mode === 'practice-result') {
    return (
      <ListeningResult
        section={view.section}
        answers={view.answers}
        elapsedSecs={view.secs}
        onBack={() => setView({ mode: 'home' })}
        onRetry={() => setView({ mode: 'practice', section: view.section })}
      />
    );
  }

  if (view.mode === 'fulltest') {
    return (
      <ListeningFullTest
        sections={view.testSet.sections}
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  return null;
}
