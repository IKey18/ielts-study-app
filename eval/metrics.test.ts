import { describe, expect, it } from 'vitest';
import { TASK1_LIST } from '@/data/writing';
import speaking from './speaking-cases.json';
import figures from './task1-cases.json';
import { agreement, bootstrap, plantedIndex, spearman } from './metrics';

describe('agreement with examiners', () => {
  const truth = [4, 4, 5, 5.5, 6, 6, 7.5, 8, 8.5];

  it('scores a perfect grader as perfect', () => {
    const r = agreement(truth.map(t => ({ graded: t, truth: t })));
    expect(r).toEqual({ bias: 0, mae: 0, within: 1 });
    expect(spearman(truth, truth)).toBeCloseTo(1);
  });

  it('gives a grader that always answers 6 no credit for ordering', () => {
    expect(spearman(truth.map(() => 6), truth)).toBe(0);
    expect(agreement(truth.map(t => ({ graded: 6, truth: t }))).mae).toBeGreaterThan(1);
  });

  it('reports the direction of a bias', () => {
    expect(agreement([{ graded: 5, truth: 6 }, { graded: 6, truth: 7.5 }]).bias).toBe(-1.25);
  });

  it('puts the statistic inside its own interval', () => {
    const [lo, hi] = bootstrap(truth, xs => xs.reduce((a, b) => a + b) / xs.length);
    expect(lo).toBeLessThan(6.06);
    expect(hi).toBeGreaterThan(6.06);
  });
});

describe('planted mistakes', () => {
  it('appear exactly once in the answer they were planted in', () => {
    for (const c of speaking) {
      const text = c.qaPairs.map(q => q.answer).join('\n');
      for (const p of c.planted) expect(text.split(p.wrong).length, p.wrong).toBe(2);
    }
    for (const c of figures) {
      expect(TASK1_LIST.some(t => t.id === c.taskId), c.taskId).toBe(true);
      expect(c.answer.split(/\s+/).length, c.id).toBeGreaterThanOrEqual(150);
      for (const p of c.planted) expect(c.answer.split(p.wrong).length, p.wrong).toBe(2);
    }
  });

  it('are matched from a longer or a shorter quotation', () => {
    const c = speaking[0], text = c.qaPairs.map(q => q.answer).join('\n');
    expect(plantedIndex('we discuss about real problems, like why prices go up', c.planted, text)).toBe(0);
    expect(plantedIndex('run a small shop', c.planted, text)).toBe(1);
    expect(plantedIndex("I'm in my third year now", c.planted, text)).toBe(-1);
    expect(plantedIndex('not in the answer', c.planted, text)).toBe(-1);
  });
});
