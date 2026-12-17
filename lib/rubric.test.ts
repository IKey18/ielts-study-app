import { describe, expect, it } from 'vitest';
import results from '../eval/results/models.json';
import { examinerEstimate } from './rubric';

const samples = results.map(r => ({ examiner: r.examiner, given: r['sonnet-5 (v2)'], practice: r.set === 'practice' }));
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;

/** Least-squares line from Claude's band to the examiner's, read off at the nearest half band. */
function fitted(from: typeof samples) {
  const points = from.map(s => [mean(s.given), s.examiner]);
  const [mx, my] = [mean(points.map(p => p[0])), mean(points.map(p => p[1]))];
  const slope = points.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0)
              / points.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  return (band: number) => Math.round((my + slope * (band - mx)) * 2) / 2;
}

describe('examinerEstimate', () => {
  const bands = Array.from({ length: 11 }, (_, i) => 4 + i / 2);

  it.each(bands)('at band %s reports the samples the eval measured', band => {
    const gave = samples.filter(s => s.given.includes(band)).map(s => s.examiner);
    expect(examinerEstimate(band)?.seen).toEqual(
      gave.length ? { low: Math.min(...gave), high: Math.max(...gave), answers: gave.length } : undefined,
    );
  });

  it.each([4, 4.5, 5, 5.5])('at band %s is the fitted line, from the first nine samples or all of them', band => {
    expect(examinerEstimate(band)?.band).toBe(fitted(samples.filter(s => s.practice))(band));
    expect(examinerEstimate(band)?.band).toBe(fitted(samples)(band));
  });

  it('never falls as the grade rises, and stops being exact at 6', () => {
    const estimates = bands.map(b => examinerEstimate(b)!);
    for (let i = 1; i < estimates.length; i++) expect(estimates[i].band).toBeGreaterThanOrEqual(estimates[i - 1].band);
    expect(estimates.map(e => !!e.orMore)).toEqual(bands.map(b => b >= 6));
  });

  it('is closer to the examiner than the raw grade on the eight unread samples', () => {
    const distance = (f: (band: number) => number) =>
      mean(samples.filter(s => !s.practice).map(s => mean(s.given.map(b => Math.abs(f(b) - s.examiner)))));
    expect(distance(b => b)).toBeCloseTo(0.97, 2);
    expect(distance(b => examinerEstimate(b)!.band)).toBeCloseTo(0.56, 2);
  });
});
