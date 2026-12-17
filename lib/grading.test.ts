import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { overallBand } from './rubric';

/**
 * Contract test for the Claude grading call, with the network stubbed out.
 *
 * It pins what actually goes over the wire — the API version, the credential
 * header, the structured-output request — so an SDK upgrade that changes any
 * of it fails here rather than in production. No request leaves the machine
 * and nothing is billed.
 */

// What Claude returns: no overall band, which `grading.ts` works out.
const WRITING_GRADE = {
  ta: 6.5, cc: 6.5, lr: 6.0, gra: 7.0,
  focus:     '結論を明確にしましょう。',
  errors:    [{ original: 'peoples', correction: 'people', explanation: '不可算です。' }],
  vocab:     [{ weak: 'good', strong: 'beneficial' }],
  structure: '段落構成は明確です。',
  strengths: '語彙が豊富です。',
};

const SPEAKING_GRADE = {
  fc: 6.0, lr: 6.0, gra: 6.0,
  focus:     '具体例を増やしましょう。',
  errors:    [],
  vocab:     [],
  strengths: '流暢です。',
};

type Captured = { url: string; headers: Headers; body: Record<string, unknown> };

function message(content: unknown[], stopReason: string) {
  return {
    id: 'msg_test', type: 'message', role: 'assistant', model: 'claude-sonnet-5',
    content, stop_reason: stopReason, stop_sequence: null, stop_details: null,
    usage: { input_tokens: 10, output_tokens: 10 },
  };
}

const text = (t: string) => [{ type: 'text', text: t, citations: null }];

/** Import a fresh copy of the module whose client talks to a fake fetch. */
async function loadGrading(reply: object) {
  const calls: Captured[] = [];
  vi.stubEnv('ANTHROPIC_API_KEY', 'sk-ant-test');
  vi.stubGlobal('fetch', vi.fn(async (url: string | URL, init: RequestInit) => {
    calls.push({
      url:     String(url),
      headers: new Headers(init.headers),
      body:    JSON.parse(String(init.body)),
    });
    return new Response(JSON.stringify(reply), {
      status:  200,
      headers: { 'content-type': 'application/json' },
    });
  }));
  vi.resetModules();
  const grading = await import('./grading');
  return { grading, calls };
}

const essayInput = { taskType: 'task2' as const, prompt: 'Discuss.', essay: 'Many peoples say this is a good idea.' };

// Loading the SDK the first time can take seconds on a busy machine. Keep that
// out of the first test's time limit.
beforeAll(async () => { await import('./grading'); }, 60_000);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe('grading request', () => {
  it('goes out on API version 2026-10-21 with the key as a bearer token', async () => {
    const { grading, calls } = await loadGrading(message(text(JSON.stringify(WRITING_GRADE)), 'end_turn'));
    await grading.gradeWriting(essayInput);

    expect(calls).toHaveLength(1);
    const { url, headers } = calls[0];
    expect(url).toMatch(/\/v1\/messages$/);
    expect(headers.get('anthropic-version')).toBe('2026-10-21');
    expect(headers.get('authorization')).toBe('Bearer sk-ant-test');
    expect(headers.get('x-api-key')).toBeNull();
  });

  it('asks for structured output with adaptive thinking and no sampling parameters', async () => {
    const { grading, calls } = await loadGrading(message(text(JSON.stringify(WRITING_GRADE)), 'end_turn'));
    await grading.gradeWriting(essayInput);

    const { body } = calls[0];
    expect(body.model).toBe(grading.GRADING_MODEL);
    expect(body.thinking).toEqual({ type: 'adaptive' });
    const config = body.output_config as { effort: string; format: { type: string; schema: object } };
    expect(config.effort).toBe('medium');
    expect(config.format.type).toBe('json_schema');
    expect(config.format.schema).toBeTypeOf('object');
    // Removed on 2026-10-21: sending any of them is a 400.
    for (const key of ['temperature', 'top_p', 'top_k']) expect(body).not.toHaveProperty(key);
  });

  it('gives the grader the Task 1 figures, or tells it there are none', async () => {
    const { grading } = await loadGrading(message([], 'end_turn'));
    const input = { taskType: 'task1' as const, prompt: 'Summarise.', essay: 'The chart shows homes.' };
    const sent = (chartData?: { headers: string[]; rows: string[][] }) => {
      const { params } = grading.writingRequest({ ...input, chartData });
      return { system: String(params.system), user: String(params.messages[0].content) };
    };

    const withData = sent({ headers: ['Year', 'Owned (%)'], rows: [['1918', '23'], ['2011', '64']] });
    expect(withData.user).toContain('CHART DATA:\nYear | Owned (%)\n1918 | 23\n2011 | 64\n');
    expect(withData.system).toContain('contradict the chart data');

    const without = sent();
    expect(without.user).not.toContain('CHART DATA');
    expect(without.system).toContain('do not judge or correct any figures');
  });

  it('grades each task on its own first criterion', async () => {
    const { grading } = await loadGrading(message([], 'end_turn'));
    const system = (taskType: 'task1' | 'task2') => String(grading.writingRequest({ ...essayInput, taskType }).params.system);
    expect(system('task1')).toContain('Task Achievement');
    expect(system('task1')).not.toContain('Task Response');
    expect(system('task2')).toContain('Task Response');
    expect(system('task2')).not.toContain('chart');
  });
});

describe('reading the grade', () => {
  it('works out the overall band itself, whatever Claude says it is', async () => {
    const reply = { ...WRITING_GRADE, band: 9, ta: 5, cc: 5, lr: 4.5, gra: 4 };
    const { grading } = await loadGrading(message(text(JSON.stringify(reply)), 'end_turn'));
    await expect(grading.gradeWriting(essayInput)).resolves.toMatchObject({ band: 4.5 });
  });

  it('drops corrections that misquote the answer or change nothing', async () => {
    const real = WRITING_GRADE.errors[0];
    const reply = {
      ...WRITING_GRADE,
      errors: [{ ...real, original: 'all peoples' }, real, { ...real, correction: real.original }, { ...real, correction: '' }],
      vocab:  [{ weak: 'nice', strong: 'pleasant' }, ...WRITING_GRADE.vocab],
    };
    const { grading } = await loadGrading(message(text(JSON.stringify(reply)), 'end_turn'));
    const grade = await grading.gradeWriting(essayInput);
    expect(grade.errors).toEqual([real]);
    expect(grade.vocab).toEqual(WRITING_GRADE.vocab);
  });

  it('rounds the overall band the way IELTS does', () => {
    expect(overallBand([6, 6, 6, 7])).toBe(6.5);
    expect(overallBand([6, 6.5, 7, 7.5])).toBe(7);
    expect(overallBand([6, 6, 6, 6.5])).toBe(6);
    expect(overallBand([6, 6, 7])).toBe(6.5);
  });

  it('returns the parsed writing grade with an overall band', async () => {
    const { grading } = await loadGrading(message(text(JSON.stringify(WRITING_GRADE)), 'end_turn'));
    await expect(grading.gradeWriting(essayInput)).resolves.toEqual({
      band: 6.5, ...WRITING_GRADE, examiner: { band: 7.5, orMore: true },
    });
  });

  it("adds the examiner estimate and leaves Claude's own band alone", async () => {
    const at = async (band: number) => {
      const reply = { ...WRITING_GRADE, ta: band, cc: band, lr: band, gra: band };
      const { grading } = await loadGrading(message(text(JSON.stringify(reply)), 'end_turn'));
      return grading.gradeWriting(essayInput);
    };
    expect(await at(5)).toMatchObject({ band: 5, ta: 5, examiner: { band: 6, seen: { low: 5, high: 7, answers: 9 } } });
    expect(await at(8)).toMatchObject({ band: 8, examiner: { band: 7.5, orMore: true } });
  });

  it('still uses the model that estimate was measured on', async () => {
    // Changing the model? Measure the official answers again, then update the table in rubric.ts.
    const { grading } = await loadGrading(message([], 'end_turn'));
    expect(grading.GRADING_MODEL).toBe('claude-sonnet-5');
  });

  it('returns the parsed speaking grade, even with no mistakes in it', async () => {
    const { grading } = await loadGrading(message(text(JSON.stringify(SPEAKING_GRADE)), 'end_turn'));
    await expect(grading.gradeSpeaking({
      part: 1, qaPairs: [{ question: 'Do you work?', answer: 'Yes, I am a student.' }],
    })).resolves.toEqual({ band: 6, ...SPEAKING_GRADE });
  });

  it('reports a grade cut off at max_tokens as cut off, not as an internal error', async () => {
    const { grading } = await loadGrading(message(text('{"band": 6.'), 'max_tokens'));
    const err = await grading.gradeWriting(essayInput).catch(e => e);
    expect(err).toBeInstanceOf(grading.GradingError);
    expect(err).toMatchObject({ status: 502, message: expect.stringMatching(/cut off/) });
  });

  it('reports a refusal as a refusal, even when the model wrote some text', async () => {
    const { grading } = await loadGrading(message(text('I can’t help with that.'), 'refusal'));
    const err = await grading.gradeWriting(essayInput).catch(e => e);
    expect(err).toBeInstanceOf(grading.GradingError);
    expect(err).toMatchObject({ status: 502, message: expect.stringMatching(/declined/) });
  });

  it('reports output that does not match the schema as unreadable', async () => {
    const wrong = { ...WRITING_GRADE, ta: 'six' };
    const { grading } = await loadGrading(message(text(JSON.stringify(wrong)), 'end_turn'));
    const err = await grading.gradeWriting(essayInput).catch(e => e);
    expect(err).toBeInstanceOf(grading.GradingError);
    expect(err).toMatchObject({ status: 502, message: expect.stringMatching(/unreadable/) });
  });

  it('reports a response with no text as unreadable', async () => {
    const { grading } = await loadGrading(message([], 'end_turn'));
    const err = await grading.gradeWriting(essayInput).catch(e => e);
    expect(err).toBeInstanceOf(grading.GradingError);
    expect(err).toMatchObject({ status: 502, message: expect.stringMatching(/unreadable/) });
  });
});
