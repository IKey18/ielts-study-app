import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Contract test for the Claude grading call, with the network stubbed out.
 *
 * It pins what actually goes over the wire — the API version, the credential
 * header, the structured-output request — so an SDK upgrade that changes any
 * of it fails here rather than in production. No request leaves the machine
 * and nothing is billed.
 */

const WRITING_GRADE = {
  band: 6.5, ta: 6.5, cc: 6.5, lr: 6.0, gra: 7.0,
  focus:     '結論を明確にしましょう。',
  errors:    [{ original: 'peoples', correction: 'people', explanation: '不可算です。' }],
  vocab:     [{ weak: 'good', strong: 'beneficial' }],
  structure: '段落構成は明確です。',
  strengths: '語彙が豊富です。',
};

const SPEAKING_GRADE = {
  band: 6.0, fc: 6.0, lr: 6.0, gra: 6.0,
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

const essayInput = { taskType: 'task2' as const, prompt: 'Discuss.', essay: 'Some essay text here.' };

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
});

describe('reading the grade', () => {
  it('returns the parsed writing grade', async () => {
    const { grading } = await loadGrading(message(text(JSON.stringify(WRITING_GRADE)), 'end_turn'));
    await expect(grading.gradeWriting(essayInput)).resolves.toEqual(WRITING_GRADE);
  });

  it('returns the parsed speaking grade', async () => {
    const { grading } = await loadGrading(message(text(JSON.stringify(SPEAKING_GRADE)), 'end_turn'));
    await expect(grading.gradeSpeaking({
      part: 1, qaPairs: [{ question: 'Do you work?', answer: 'Yes, I am a student.' }],
    })).resolves.toEqual(SPEAKING_GRADE);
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
    const wrong = { ...WRITING_GRADE, band: 'six' };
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
