'use client';
import { useState } from 'react';
import type { Passage, ReadingTestSet } from '@/types';
import { PASSAGES, TEST_SETS } from '@/data/reading';
import { ReadingHome }     from '@/components/reading/ReadingHome';
import { ReadingSession }  from '@/components/reading/ReadingSession';
import { ReadingResult }   from '@/components/reading/ReadingResult';
import { FullTestSession, type FullTestResult } from '@/components/reading/FullTestSession';
import { FullTestResult as FullTestResultScreen } from '@/components/reading/FullTestResult';

type View =
  | { mode: 'home' }
  | { mode: 'practice'; passage: Passage }
  | { mode: 'practice-result'; passage: Passage; answers: Record<number, string>; secs: number }
  | { mode: 'fulltest'; testSet: ReadingTestSet }
  | { mode: 'fulltest-result'; result: FullTestResult };

export default function ReadingPage() {
  const [view, setView] = useState<View>({ mode: 'home' });

  if (view.mode === 'home') {
    return (
      <ReadingHome
        passages={PASSAGES}
        testSets={TEST_SETS}
        onPractice={p  => setView({ mode: 'practice', passage: p })}
        onFullTest={t  => setView({ mode: 'fulltest', testSet: t })}
      />
    );
  }

  if (view.mode === 'practice') {
    return (
      <ReadingSession
        passage={view.passage}
        onComplete={(answers, secs) =>
          setView({ mode: 'practice-result', passage: view.passage, answers, secs })
        }
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  if (view.mode === 'practice-result') {
    return (
      <ReadingResult
        passage={view.passage}
        answers={view.answers}
        elapsedSecs={view.secs}
        onBack={() => setView({ mode: 'home' })}
        onRetry={() => setView({ mode: 'practice', passage: view.passage })}
      />
    );
  }

  if (view.mode === 'fulltest') {
    return (
      <FullTestSession
        testSet={view.testSet}
        onComplete={result => setView({ mode: 'fulltest-result', result })}
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  if (view.mode === 'fulltest-result') {
    return (
      <FullTestResultScreen
        result={view.result}
        onBack={() => setView({ mode: 'home' })}
      />
    );
  }

  return null;
}
