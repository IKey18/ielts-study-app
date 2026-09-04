'use client';
import { useState } from 'react';
import type { WritingTask1, WritingTask2, WritingTestSet } from '@/types';
import { TASK1_LIST, TASK2_LIST, WRITING_TEST_SETS } from '@/data/writing';
import { WritingHome }     from '@/components/writing/WritingHome';
import { WritingPractice } from '@/components/writing/WritingPractice';
import { WritingFullTest } from '@/components/writing/WritingFullTest';

type View =
  | { mode: 'home' }
  | { mode: 'task1'; task: WritingTask1 }
  | { mode: 'task2'; task: WritingTask2 }
  | { mode: 'fulltest'; set: WritingTestSet };

export default function WritingPage() {
  const [view, setView] = useState<View>({ mode: 'home' });

  if (view.mode === 'home') {
    return (
      <WritingHome
        task1List={TASK1_LIST}
        task2List={TASK2_LIST}
        testSets={WRITING_TEST_SETS}
        onTask1={t => setView({ mode: 'task1', task: t })}
        onTask2={t => setView({ mode: 'task2', task: t })}
        onFullTest={s => setView({ mode: 'fulltest', set: s })}
      />
    );
  }

  if (view.mode === 'task1') {
    return (
      <WritingPractice
        task={view.task}
        timeLimit={20 * 60}
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  if (view.mode === 'task2') {
    return (
      <WritingPractice
        task={view.task}
        timeLimit={40 * 60}
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  if (view.mode === 'fulltest') {
    return (
      <WritingFullTest
        testSet={view.set}
        onExit={() => setView({ mode: 'home' })}
      />
    );
  }

  return null;
}
