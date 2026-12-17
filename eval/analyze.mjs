/**
 * Turn the recorded grades into the numbers in eval/README.md. Costs nothing.
 *
 *   node eval/analyze.mjs --run v2           # print, and write eval/results/v2.json
 *   node eval/analyze.mjs --run v2 --review  # also write every correction out for reading
 *
 * The written file holds scores only. The answers and the model's comments on
 * them stay in eval/.local, because some of the answers are not ours to publish.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { quoteFound } from '../lib/quotes.ts';
import { overallBand } from '../lib/rubric.ts';
import { agreement, bootstrap, mean, plantedIndex, spearman } from './metrics.ts';

const at   = process.argv.indexOf('--run');
if (at < 0) throw new Error('name the run: --run baseline or --run v2');
const RUN  = process.argv[at + 1];
const DIR  = 'eval/.local/' + RUN;
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const rows = path => existsSync(path)
  ? readFileSync(path, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
  : [];
const r2 = x => Array.isArray(x) ? x.map(r2) : Math.round(x * 100) / 100;

const official = read('eval/.local/official.json');
const ellipse  = read('eval/ellipse-sample.json');
const speaking = read('eval/speaking-cases.json');
const figures  = read('eval/task1-cases.json');
const essays   = read('eval/.local/ellipse.json');
const answerOf = new Map([
  ...official.map(c => [c.id, c.answer]),
  ...ellipse.map(c => [c.id, essays[c.id]]),
  ...speaking.map(c => [c.id, c.qaPairs.map(q => q.answer).join('\n')]),
]);

const all    = [...rows(DIR + '/results.jsonl'), ...rows(DIR + '/errors.jsonl')];
const usable = all.filter(g => g.feedback && typeof g.rep === 'number'); // not the pilot or dev calls
const grades = usable.filter(g => g.set !== 'figures');                  // the 75 answers every run has
const of     = id => usable.filter(g => g.id === id).sort((a, b) => a.rep - b.rep).map(g => g.feedback);
const avg    = (id, key) => mean(of(id).map(f => f[key]));
const reps   = [...new Set(grades.map(g => g.rep))].sort();

/* ── Against IELTS examiners ──────────────────────────────────── */

const pairs  = official.map(c => ({ id: c.id, truth: c.band, bands: of(c.id).map(f => f.band), graded: avg(c.id, 'band') }));
const single = pairs.flatMap(p => p.bands.map(b => ({ graded: b, truth: p.truth })));
const examiners = {
  answers: pairs.map(({ id, truth, bands }) => ({ id, examiner: truth, graded: bands })),
  ...Object.fromEntries(Object.entries(agreement(single)).map(([k, v]) => [k, r2(v)])),
  maeInterval: r2(bootstrap(pairs, s => mean(s.flatMap(p => p.bands.map(b => Math.abs(b - p.truth)))))),
  alwaysSayingSix: r2(agreement(pairs.map(p => ({ graded: 6, truth: p.truth }))).mae),
  order: r2(spearman(pairs.map(p => p.graded), pairs.map(p => p.truth))),
};

/* ── Against the ELLIPSE raters (order only: their scale is 1–5) ─ */

const rank = (ours, theirs) => {
  const points = ellipse.map(c => ({ x: avg(c.id, ours), y: c[theirs] }));
  const stat = s => spearman(s.map(p => p.x), s.map(p => p.y));
  return { spearman: r2(stat(points)), interval: r2(bootstrap(points, stat)) };
};
const single60 = n => ellipse.map(c => c.raters[n]);
const ours60   = ellipse.map(c => avg(c.id, 'band'));
const raters = {
  essays: ellipse.length,
  // The fair comparison: one person against the other, and us against each person.
  personAgainstPerson: r2(spearman(single60(0), single60(1))),
  usAgainstOnePerson:  r2(mean([0, 1].map(n => spearman(ours60, single60(n))))),
  overall:    rank('band', 'overall'),
  oneRunOnly: r2(mean(reps.map(rep => spearman(
    ellipse.map(c => grades.find(g => g.id === c.id && g.rep === rep).feedback.band), ellipse.map(c => c.overall))))),
  grammar:    rank('gra', 'grammar'),
  vocabulary: rank('lr', 'vocabulary'),
  cohesion:   rank('cc', 'cohesion'),
  bandAtEachLevel: Object.fromEntries([...new Set(ellipse.map(c => c.overall))].map(level =>
    [level, r2(mean(ellipse.filter(c => c.overall === level).map(c => avg(c.id, 'band'))))])),
};

/* ── Same answer, graded again ────────────────────────────────── */

const spreads = [...answerOf.keys()].map(id => {
  const bands = of(id).map(f => f.band);
  return Math.max(...bands) - Math.min(...bands);
});
const share = (xs, test) => r2(mean(xs.map(x => (test(x) ? 1 : 0))));
const repeat = {
  answers: spreads.length, runsEach: reps.length,
  identical: share(spreads, s => s === 0), halfBand: share(spreads, s => s === 0.5),
  oneBandOrMore: share(spreads, s => s >= 1), widest: Math.max(...spreads),
};

/* ── Faults a program can see ─────────────────────────────────── */

const items = grades.flatMap(g => {
  const answer = answerOf.get(g.id);
  return [
    ...g.feedback.errors.map(e => ({ kind: 'errors', g, e, quote: e.original, real: quoteFound(e.original, answer), same: e.original.trim() === e.correction.trim() })),
    ...g.feedback.vocab.map(e => ({ kind: 'vocab', g, e, quote: e.weak, real: quoteFound(e.weak, answer) })),
  ];
});
const faults = (kind, set) => {
  const some = items.filter(i => i.kind === kind && (!set || i.g.set === set));
  return { listed: some.length, notInAnswer: some.filter(i => !i.real).length };
};
const keys = f => ('ta' in f ? ['ta', 'cc', 'lr', 'gra'] : ['fc', 'lr', 'gra']);
const mechanical = {
  grades: grades.length,
  correctionsPerGrade: r2(mean(grades.map(g => g.feedback.errors.length))),
  overallIsNotTheAverage: grades.filter(g => g.feedback.band !== overallBand(keys(g.feedback).map(k => g.feedback[k]))).length,
  correctionsQuotingMissingText: { writing: faults('errors', 'official').notInAnswer + faults('errors', 'ellipse').notInAnswer, speaking: faults('errors', 'speaking').notInAnswer, of: faults('errors').listed },
  vocabularyQuotingMissingText:  { writing: faults('vocab', 'official').notInAnswer + faults('vocab', 'ellipse').notInAnswer, speaking: faults('vocab', 'speaking').notInAnswer, of: faults('vocab').listed },
  correctionsThatChangeNothing: items.filter(i => i.same).length,
  gradesWithMistakesInThem: new Set(items.filter(i => !i.real || i.same).map(i => i.g)).size,
};

/* ── Planted mistakes ─────────────────────────────────────────── */

const extra = [];
function plantedIn(cases, textOf) {
  let found = 0, possible = 0;
  const others = [];
  for (const c of cases) {
    for (const f of of(c.id)) {
      const hits = f.errors.map(e => plantedIndex(e.original, c.planted, textOf(c)));
      found    += new Set(hits.filter(h => h >= 0)).size;
      possible += c.planted.length;
      f.errors.forEach((e, i) => { if (hits[i] < 0) others.push({ id: c.id, ...e }); });
    }
  }
  extra.push(...others);
  const clean = new Set(cases.filter(c => !c.planted.length).map(c => c.id));
  return { found, possible, listedButNotPlanted: others.length, onTheCleanAnswer: others.filter(e => clean.has(e.id)).length };
}
const planted = plantedIn(speaking, c => answerOf.get(c.id));
// Wrong figures planted in Task 1 answers. The baseline run did not have these.
const wrongFigures = figures.some(c => of(c.id).length) ? plantedIn(figures, c => c.answer) : undefined;

/* ── Cost ─────────────────────────────────────────────────────── */

const total = all.reduce((s, g) => s + (g.cost ?? 0), 0);
const direct = all.filter(g => g.via === 'direct');
const cost = {
  spentDollars: r2(total),
  perGradeOnTheSite: Math.round(mean(grades.map(g => g.cost * 2)) * 1e4) / 1e4,
  secondsPerGrade: direct.length ? r2(mean(direct.map(g => g.seconds))) : null,
  gradesThatUsedThinking: share(grades, g => (g.usage.output_tokens_details?.thinking_tokens ?? 0) > 0),
  failures: rows(DIR + '/errors.jsonl').length,
};

const out = { run: RUN, model: grades[0].model, examiners, raters, repeat, mechanical, planted, wrongFigures, cost };
console.log(JSON.stringify(out, null, 1));
mkdirSync('eval/results', { recursive: true });
writeFileSync(`eval/results/${RUN}.json`, JSON.stringify(out, null, 2) + '\n');

if (process.argv.includes('--review')) {
  const line = i => `${i.g.id}#${i.g.rep} ${i.real ? '' : '[NOT IN ANSWER] '}${i.kind === 'errors' ? `${i.e.original}  =>  ${i.e.correction}  | ${i.e.explanation}` : `${i.e.weak}  ->  ${i.e.strong}`}`;
  writeFileSync(DIR + '/review-errors.txt', items.filter(i => i.kind === 'errors').map(line).join('\n'));
  writeFileSync(DIR + '/review-vocab.txt',  items.filter(i => i.kind === 'vocab').map(line).join('\n'));
  writeFileSync(DIR + '/review-unplanted.json', JSON.stringify(extra, null, 1));
}
