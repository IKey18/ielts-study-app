import { describe, expect, it } from 'vitest';
import { quoteFound } from './quotes';

describe('quoteFound', () => {
  const answer = 'The view was, how can I say, really beautiful. I don’t know why.';

  it('accepts real quotations however they are punctuated', () => {
    for (const q of ['really beautiful', '"The view was"', "I don't know why", 'the view was … really beautiful.', 'view / beautiful'])
      expect(quoteFound(q, answer), q).toBe(true);
  });

  it('rejects a phrase the candidate never used', () => {
    expect(quoteFound('very beautiful', answer)).toBe(false);
    expect(quoteFound('', answer)).toBe(false);
  });
});
