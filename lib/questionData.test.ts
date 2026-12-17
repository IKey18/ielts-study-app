import { describe, expect, it } from 'vitest';
import { PASSAGES } from '@/data/reading';
import { RAW_VOCAB } from '@/data/vocabulary';
import { TASK1_LIST, TASK2_LIST } from '@/data/writing';

/**
 * A question whose answer is not in the text can never be answered correctly,
 * and nothing in the UI reveals it: the learner is simply marked wrong.
 */
describe.each(PASSAGES)('reading passage $id — $title', passage => {
  const text = passage.paragraphs.map(p => p.text).join(' ').toLowerCase();

  it('numbers its questions 1..n', () => {
    const ids = passage.questionGroups.flatMap(g => g.questions.map(q => q.id));
    expect(ids).toEqual(ids.map((_, i) => i + 1));
  });

  it('has an answer the reader can find or choose', () => {
    for (const g of passage.questionGroups) {
      for (const q of g.questions) {
        if (g.type === 'sentence_completion') {
          expect(text, `Q${q.id}`).toContain(q.answer.toLowerCase());
          if (g.instruction.includes('ONE WORD ONLY')) expect(q.answer, `Q${q.id}`).not.toContain(' ');
        }
        if (g.type === 'multiple_choice') {
          expect(g.questions.find(m => m.id === q.id)!.options.map(o => o.code), `Q${q.id}`).toContain(q.answer);
        }
        if (g.type === 'matching_headings') {
          expect(g.headings.map(h => h.code), `Q${q.id}`).toContain(q.answer);
        }
      }
    }
  });
});

/**
 * The chart, the question and the model answer are written by hand in three
 * places, and the AI grader is told to trust the chart. A model answer that
 * disagrees with it teaches the learner something wrong.
 */
describe.each(TASK1_LIST)('Writing $label', task => {
  const { headers, rows } = task.chartData;
  const cells = rows.flatMap(r => r.slice(1));
  const texts = [task.prompt, task.modelAnswer];
  const YEAR  = /\b(?:19|20)\d\d\b/g;

  it('has a figure in every cell the question is about', () => {
    for (const row of rows) expect(row).toHaveLength(headers.length);
  });

  it('shows every year the question compares', () => {
    const years = [...new Set(task.prompt.match(YEAR))];
    const shown = [...headers, ...rows.map(r => r[0])].join(' ');
    if (years.length > 1) for (const y of years) expect(shown).toContain(y);
  });

  it('counts its rows and columns correctly in words', () => {
    const numbers = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
    const counted = new RegExp(`\\b(${numbers.join('|')}) (?:\\w+ )?(countries|subjects|age groups|leisure activities)\\b`, 'g');
    for (const text of texts) {
      for (const [phrase, word, noun] of text.matchAll(counted)) {
        expect(numbers.indexOf(word) + 2, phrase).toBe(noun === 'leisure activities' ? headers.length - 1 : rows.length);
      }
    }
  });

  it('quotes only figures that are in the chart, or the gap between two of them', () => {
    const values = cells.map(Number).filter(Number.isFinite);
    const gaps   = values.flatMap(a => values.map(b => Math.abs(a - b).toFixed(1)));
    const known  = new Set([...values.map(v => v.toFixed(1)), ...gaps]);
    const prose  = rows.reduce((text, r) => text.replaceAll(r[0], ''), task.modelAnswer)
      .replace(/\b\d+–\d+\b|\b\d{4}s?\b|\b\d+th\b|\baged \d+\b|\b50% mark\b/g, '');
    for (const n of prose.match(/\d+(?:\.\d+)?/g) ?? []) expect(known, n).toContain(Number(n).toFixed(1));
  });

  it('joins points with a line only when they are in time order', () => {
    if (task.topic === 'Line Graph') for (const r of rows) expect(r[0]).toMatch(/^\d{4}$/);
  });
});

it.each([...TASK1_LIST, ...TASK2_LIST])('model answer $label meets its own word limit', task => {
  const least = Number(task.prompt.match(/at least (\d+) words/)?.[1]);
  expect(task.modelAnswer.trim().split(/\s+/).length).toBeGreaterThanOrEqual(least);
});

describe('vocabulary', () => {
  it('lists each word once, because progress is stored by word', () => {
    const words = RAW_VOCAB.map(e => e.word.toLowerCase());
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  it('gives every word a Japanese meaning and a part of speech', () => {
    const incomplete = RAW_VOCAB.filter(e => !/[\u3040-\u30ff\u4e00-\u9fff]/.test(e.meaning) || !e.pos);
    expect(incomplete.map(e => e.word)).toEqual([]);
  });
});
