/**
 * Run the app's own grader over the eval answers. SPENDS API CREDIT.
 *
 *   node --env-file=.env.local eval/run.mjs dev --run v2            # 9 grades, full price
 *   node --env-file=.env.local eval/run.mjs batch 1 --run v2        # all 78 once, half price
 *   node --env-file=.env.local eval/run.mjs batch 1 --run v2 --dry  # free: check the requests
 *   node --env-file=.env.local eval/run.mjs spend --run v2          # free: what it has cost
 *
 * `dev` grades the practice answers: the app's own model answers and the nine
 * official samples. Try changes on those (--model, --effort, --set official), then
 * judge the result on official answers that played no part in choosing it.
 *
 * The requests come from `writingRequest` / `speakingRequest` in lib/grading.ts,
 * so this measures what the site sends, not a copy of it. The Batches API runs
 * the same request at half price.
 *
 * Nothing is sent if it is expected to take the total past --cap (default $5).
 * Every grade is one line in eval/.local/<run>/results.jsonl with its token use;
 * a failed call goes to errors.jsonl and still counts towards the spend.
 */
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import Anthropic from '@anthropic-ai/sdk';
import { TASK1_LIST, TASK2_LIST } from '../data/writing.ts';
import { GRADING_MODEL, speakingRequest, writingRequest } from '../lib/grading.ts';

// Dollars per million tokens, in / out.
const PRICE = { 'claude-sonnet-5': [2, 10], 'claude-sonnet-5-5': [2, 10], 'claude-opus-5-5': [4, 20] };
const [command, repArg] = process.argv.slice(2);

function flag(name, fallback) {
  const at = process.argv.indexOf('--' + name);
  return at < 0 ? fallback : process.argv[at + 1];
}

const MODEL   = flag('model', GRADING_MODEL);
const CAP     = Number(flag('cap', 5));
const RUN     = flag('run');
if (!RUN) throw new Error('name the run, for example --run v2, so that two graders are never mixed');
const DIR     = 'eval/.local/' + RUN;
const RESULTS = DIR + '/results.jsonl';
const ERRORS  = DIR + '/errors.jsonl';
const STATE   = DIR + '/batches.json';
mkdirSync(DIR, { recursive: true });

const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const readRows = path => existsSync(path)
  ? readFileSync(path, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line))
  : [];
const addRow = (path, row) => appendFileSync(path, JSON.stringify(row) + '\n');

/* ── The answers ──────────────────────────────────────────────── */

const essays = readJson('eval/.local/ellipse.json');
const cases = [
  ...readJson('eval/.local/official.json').map(c => ({
    id: c.id, set: 'official',
    build: () => writingRequest({ taskType: c.taskType, prompt: c.prompt, essay: c.answer }),
  })),
  ...readJson('eval/ellipse-sample.json').map(c => ({
    id: c.id, set: 'ellipse',
    // The corpus names each essay's topic but does not include the question.
    build: () => writingRequest({
      taskType: 'task2',
      prompt:   'Write an essay on the following topic: ' + c.topic + '.',
      essay:    essays[c.id],
    }),
  })),
  ...readJson('eval/speaking-cases.json').map(c => ({
    id: c.id, set: 'speaking',
    build: () => speakingRequest({ part: c.part, qaPairs: c.qaPairs }),
  })),
  // Not in the baseline run: the grader had no figures to check then.
  ...readJson('eval/task1-cases.json').map(c => {
    const { prompt, chartData } = TASK1_LIST.find(t => t.id === c.taskId);
    return { id: c.id, set: 'figures', build: () => writingRequest({ taskType: 'task1', prompt, chartData, essay: c.answer }) };
  }),
];

// Official answers kept for judging a finished change. Graded only with --set heldout.
const heldout = readJson('eval/.local/heldout.json').map(c => ({
  id: c.id, set: 'heldout',
  build: () => writingRequest({ taskType: c.taskType, prompt: c.prompt, essay: c.answer }),
}));

const practice = [
  ...TASK1_LIST.map(t => ({ ...t, taskType: 'task1' })),
  ...TASK2_LIST.map(t => ({ ...t, taskType: 'task2' })),
].map(t => ({
  id: 'model-' + t.id, set: 'dev',
  build: () => writingRequest({ taskType: t.taskType, prompt: t.prompt, chartData: t.chartData, essay: t.modelAnswer }),
})).concat(cases.filter(c => c.set === 'official'), heldout)
  .filter(c => flag('set') ? c.set === flag('set') : c.set !== 'heldout')
  .filter(c => c.id.startsWith(flag('only', '')));

/**
 * --anchors: show the grader official answers with the examiner's band and reason.
 * The answer being graded is left out of its own examples.
 */
function anchorsFor(c) {
  const shown = readJson('eval/.local/official.json').filter(a => a.id !== c.id).sort((a, b) => a.band - b.band);
  return `REFERENCE ANSWERS
Real exam answers, with the band that official examiners gave and their reasons. Use them as the measure of how good an answer has to be for each band. Before you score, decide which of them the new answer is better than and which it is worse than, and place it between those.

${shown.map(a => `<reference band="${a.band}" task="${a.taskType === 'task1' ? 1 : 2}">
Question: ${a.prompt}

Answer: ${a.answer}

Examiner: Band ${a.band}. ${a.comment}
</reference>`).join('\n\n')}`;
}

/** The app's own request, unless a flag asks to try another setting. */
function requestFor(c) {
  const { params } = c.build();
  const effort = flag('effort', params.output_config.effort);
  const system = process.argv.includes('--anchors') ? `${params.system}\n\n${anchorsFor(c)}` : params.system;
  let format = params.output_config.format;
  if (process.argv.includes('--place')) {
    // Make it write the comparison down before it fills in anything else.
    const placement = {
      type: 'string',
      description: 'In English, 2-3 sentences: the reference answers this one is better than, the ones it is worse than, '
        + 'and the overall band between them that the same examiners would give. The bands below must agree with it.',
    };
    const { properties, required, ...rest } = format.schema;
    format = { type: format.type, schema: { ...rest, properties: { placement, ...properties }, required: ['placement', ...required] } };
  }
  return { ...params, system, model: MODEL, output_config: { ...params.output_config, effort, format } };
}

/* ── Money ────────────────────────────────────────────────────── */

function cost(usage, half) {
  const [input, output] = PRICE[MODEL];
  const read  = usage.cache_read_input_tokens ?? 0;
  const write = usage.cache_creation_input_tokens ?? 0;
  const full  = ((usage.input_tokens + read * 0.1 + write * 1.25) * input + usage.output_tokens * output) / 1e6;
  return half ? full / 2 : full;
}

const spent = () => [...readRows(RESULTS), ...readRows(ERRORS)].reduce((sum, r) => sum + (r.cost ?? 0), 0);

/** Stop before sending anything that would be expected to pass the cap. */
function guard(count, half) {
  const seen = readRows(RESULTS).map(r => cost(r.usage, half)).sort((a, b) => a - b);
  // With nothing measured yet, assume every call uses its whole output allowance.
  const worst = cost({ input_tokens: 2000, output_tokens: 8000 }, half);
  const each  = seen.length ? seen[Math.floor(seen.length * 0.75)] : worst;
  const total = spent() + each * count;
  console.log(`spent so far: ${spent().toFixed(3)} dollars`);
  console.log(`${count} more at about ${each.toFixed(4)} each brings it to ${total.toFixed(2)} of the ${CAP} dollar cap`);
  if (total > CAP) throw new Error('This could pass the cap. Nothing was sent.');
}

/* ── Recording ────────────────────────────────────────────────── */

function record(c, rep, via, message, seconds) {
  const row = {
    id: c.id, set: c.set, rep, via, model: message.model, stop: message.stop_reason,
    usage: message.usage, cost: cost(message.usage, via === 'batch'), seconds,
  };
  try {
    if (message.model !== MODEL) throw new Error('answered by ' + message.model);
    const text = message.content.find(b => b.type === 'text')?.text ?? '{}';
    addRow(RESULTS, { ...row, feedback: c.build().read(message), placement: JSON.parse(text).placement });
  } catch (err) {
    addRow(ERRORS, { ...row, error: String(err) });
    console.error('  failed:', c.id, String(err));
  }
}

// Named outright so that a proxy set in the shell cannot redirect the run.
const client = new Anthropic({ baseURL: 'https://api.anthropic.com' });

async function dev() {
  guard(practice.length, false);
  await Promise.all(practice.map(async c => {
    const started = Date.now();
    try {
      const message = await client.messages.create(requestFor(c));
      record(c, 'dev', 'direct', message, (Date.now() - started) / 1000);
    } catch (err) {
      addRow(ERRORS, { id: c.id, rep: 'dev', error: String(err) });
      console.error('  failed:', c.id, String(err));
    }
  }));
}

async function batch(rep) {
  if (!Number.isInteger(rep) || rep < 1) throw new Error('batch needs a repeat number');
  // The format object also carries a parser function; only its data is sent.
  const requests = cases.map(c => ({ custom_id: c.id, params: JSON.parse(JSON.stringify(requestFor(c))) }));
  if (process.argv.includes('--dry')) {
    console.log(requests.length, 'requests with', new Set(requests.map(r => r.custom_id)).size, 'different ids');
    const { output_config, ...rest } = requests[0].params;
    console.log(JSON.stringify(rest, null, 1).slice(0, 700));
    console.log('effort', output_config.effort, '| format', output_config.format.type);
    return;
  }
  const state = existsSync(STATE) ? readJson(STATE) : {};
  if (!state[rep]) {
    guard(requests.length, true);
    state[rep] = (await client.messages.batches.create({ requests })).id;
    writeFileSync(STATE, JSON.stringify(state, null, 1));
  }
  console.log('repeat', rep, state[rep]);
  let status = await client.messages.batches.retrieve(state[rep]);
  while (status.processing_status !== 'ended') {
    await new Promise(resolve => setTimeout(resolve, 15_000));
    status = await client.messages.batches.retrieve(state[rep]);
  }
  const have = new Set([...readRows(RESULTS), ...readRows(ERRORS)].filter(r => r.rep === rep).map(r => r.id));
  for await (const r of await client.messages.batches.results(state[rep])) {
    if (have.has(r.custom_id)) continue;
    const c = cases.find(x => x.id === r.custom_id);
    if (r.result.type === 'succeeded') record(c, rep, 'batch', r.result.message);
    else addRow(ERRORS, { id: c.id, rep, error: JSON.stringify(r.result) });
  }
  console.log(status.request_counts);
}

if (command === 'dev') await dev();
else if (command === 'batch') await batch(Number(repArg));
else if (command !== 'spend') throw new Error('say dev, batch <n> or spend');

console.log(`grades ${readRows(RESULTS).length}, failures ${readRows(ERRORS).length}, spent ${spent().toFixed(3)} dollars`);
