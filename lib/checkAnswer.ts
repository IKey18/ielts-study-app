/** Lower-case, collapse whitespace, and drop surrounding padding. */
function normalize(s: string): string {
  return s.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * True when one word sequence is a whole-word prefix of the other.
 *
 * Sentence-completion answers are graded leniently — a candidate who writes
 * "school start" for "school start times" has demonstrated they found the right
 * span. But the comparison must be per word: a raw `startsWith` would accept a
 * single letter ("s") for any answer beginning with it and silently inflate the
 * score.
 */
function isWordPrefix(a: string, b: string): boolean {
  const aw = a.split(' ');
  const bw = b.split(' ');
  const shorter = aw.length <= bw.length ? aw : bw;
  const longer  = aw.length <= bw.length ? bw : aw;
  return shorter.every((word, i) => word === longer[i]);
}

export function checkAnswer(
  userAnswer: string,
  correctAnswer: string,
  type?: string,
): boolean {
  if (!userAnswer) return false;
  const u = normalize(userAnswer);
  const c = normalize(correctAnswer);
  if (!c) return false;
  if (u === c) return true;

  // Ignore punctuation and spacing (handles "07734 621498" vs "07734621498")
  const uN = u.replace(/[^a-z0-9]/g, '');
  const cN = c.replace(/[^a-z0-9]/g, '');
  if (uN && uN === cN) return true;

  // Alternative answers written as "lorry/truck"
  if (c.includes('/')) {
    const alternatives = c.split('/').map(normalize).filter(Boolean);
    if (alternatives.some(v => v === u)) return true;
    if (type === 'sentence_completion') {
      return alternatives.some(v => isWordPrefix(u, v));
    }
    return false;
  }

  if (type === 'sentence_completion') return isWordPrefix(u, c);

  return false;
}

export function scoreGroup(
  groupAnswers: { userAnswer: string; correctAnswer: string; type?: string }[],
): { correct: number; total: number } {
  const total = groupAnswers.length;
  const correct = groupAnswers.filter(a => checkAnswer(a.userAnswer, a.correctAnswer, a.type)).length;
  return { correct, total };
}
