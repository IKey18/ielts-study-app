/** Scoring for the grading eval. Pure functions, no network. */
import { normalise } from '../lib/quotes.ts';

export const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

/** Grader minus examiner: mean signed gap, mean absolute gap, share within `tolerance`. */
export function agreement(pairs: { graded: number; truth: number }[], tolerance = 0.5) {
  const gaps = pairs.map(p => p.graded - p.truth);
  return {
    bias:   mean(gaps),
    mae:    mean(gaps.map(Math.abs)),
    within: mean(gaps.map(g => (Math.abs(g) <= tolerance + 1e-9 ? 1 : 0))),
  };
}

function ranks(xs: number[]): number[] {
  const order = xs.map((x, i) => [x, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(xs.length);
  for (let i = 0; i < order.length;) {
    let j = i;
    while (j < order.length && order[j][0] === order[i][0]) j++;
    for (let k = i; k < j; k++) out[order[k][1]] = (i + j - 1) / 2;
    i = j;
  }
  return out;
}

/** Spearman's rank correlation with averaged ties. 0 when either side is constant. */
export function spearman(xs: number[], ys: number[]): number {
  const a = ranks(xs), b = ranks(ys), ma = mean(a), mb = mean(b);
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < a.length; i++) {
    ab += (a[i] - ma) * (b[i] - mb);
    aa += (a[i] - ma) ** 2;
    bb += (b[i] - mb) ** 2;
  }
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}

/** 95% bootstrap interval, resampling whole answers. Seeded, so reruns agree. */
export function bootstrap<T>(items: T[], stat: (sample: T[]) => number, rounds = 4000): [number, number] {
  let seed = 20261217;
  const random = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = Array.from({ length: rounds }, () =>
    stat(items.map(() => items[Math.floor(random() * items.length)]))).sort((a, b) => a - b);
  return [out[Math.floor(rounds * 0.025)], out[Math.ceil(rounds * 0.975) - 1]];
}

/** Which planted mistake, if any, does a phrase the grader marked cover? -1 for none. */
export function plantedIndex(original: string, planted: { wrong: string }[], answer: string): number {
  const text = normalise(answer);
  const span = (s: string) => {
    const n = normalise(s).replace(/^["'.,;:!?\s]+|["'.,;:!?\s]+$/g, '');
    const at = text.indexOf(n);
    return at < 0 || !n ? null : [at, at + n.length];
  };
  const marked = span(original);
  if (!marked) return -1;
  return planted.findIndex(p => {
    const s = span(p.wrong);
    return s !== null && marked[0] < s[1] && s[0] < marked[1];
  });
}
