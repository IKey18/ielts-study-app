import { describe, expect, it } from 'vitest';
import { PASSAGES } from '@/data/reading';
import { RAW_VOCAB } from '@/data/vocabulary';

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
