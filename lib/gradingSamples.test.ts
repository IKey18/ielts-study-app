import { describe, expect, it } from 'vitest';
import { GRADING_SAMPLES } from '@/data/gradingSamples';
import { TASK2_LIST } from '@/data/writing';
import { SPEAKING_DATA } from '@/data/speaking';

const { writing, speaking } = GRADING_SAMPLES;

describe('published grading samples', () => {
  it('answer questions the app still offers', () => {
    expect(TASK2_LIST.find(t => t.id === writing.taskId)?.prompt).toBe(writing.prompt);
    expect(SPEAKING_DATA.part2.find(c => c.topicEn === speaking.topic)?.title).toBe(speaking.question);
  });

  it.each([['writing', writing], ['speaking', speaking]])('%s errors quote the answer shown beside them', (_, sample) => {
    expect(sample.feedback.errors.length).toBeGreaterThan(0);
    for (const e of sample.feedback.errors) expect(sample.answer).toContain(e.original);
  });

  it('report an overall band that follows from the criteria', () => {
    const half = (n: number) => Math.round(n * 2) / 2;
    const w = writing.feedback;
    const s = speaking.feedback;
    expect(w.band).toBe(half((w.ta + w.cc + w.lr + w.gra) / 4));
    expect(s.band).toBe(half((s.fc + s.lr + s.gra) / 3));
  });
});
