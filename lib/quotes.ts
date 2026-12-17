export const normalise = (s: string) => s
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .replace(/\s+/g, ' ').trim().toLowerCase();

/**
 * Is a phrase the grader attributes to the candidate really in the answer?
 *
 * Lenient on purpose, so that what it does reject is a real misquotation:
 * capitals, curly quotes, outer punctuation, "a … b" gaps and "x / y" lists
 * all pass.
 */
export function quoteFound(quote: string, answer: string): boolean {
  const text = normalise(answer);
  const parts = normalise(quote)
    .split(/\s*(?:\.{3}|…|\s\/\s|[()~〜])\s*/)
    .map(p => p.replace(/^["'.,;:!?\s]+|["'.,;:!?\s]+$/g, ''))
    .filter(Boolean);
  return parts.length > 0 && parts.every(p => text.includes(p));
}
