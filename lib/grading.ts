import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import type { WritingFeedback, WritingTask1, SpeakingFeedback } from '@/types';
import { quoteFound } from './quotes.ts';
import { examinerEstimate, overallBand, SPEAKING_SCALE, WRITING_SCALE } from './rubric.ts';

/**
 * Claude-backed IELTS grading.
 *
 * Model choice: Sonnet 5 — cheaper than Sonnet 4.6 ($2/$10 vs $3/$15 per MTok)
 * and newer. Grading is a rubric-bound task, so `effort: "medium"` keeps
 * adaptive thinking short without losing accuracy on the band criteria.
 *
 * Output shape is enforced server-side via structured outputs (`output_config.format`)
 * rather than asking the model for JSON and regex-extracting it, so a malformed
 * response cannot reach the client.
 */
export const GRADING_MODEL = 'claude-sonnet-5';

const client = new Anthropic();

/* ── Schemas ──────────────────────────────────────────────────── */

/*
 * Claude fills the fields in this order, so what it noticed comes before the
 * bands that rest on it. The overall band is not asked for: it is arithmetic,
 * and code does it.
 */
const band = z.number().describe('IELTS band, 4.0–9.0 in 0.5 steps');

const ErrorItem = z.object({
  original:    z.string().describe('Exact phrase copied from the candidate text'),
  correction:  z.string().describe('Corrected version'),
  explanation: z.string().describe('Why, in Japanese'),
});

const VocabItem = z.object({
  weak:   z.string().describe('Exact word or phrase copied from the candidate text'),
  strong: z.string().describe('More precise / academic / natural alternative'),
});

const errors = z.array(ErrorItem).describe('Up to three clear mistakes, most important first; empty if there are none');
const vocab  = z.array(VocabItem).describe('Up to three vocabulary upgrades; only where the alternative is clearly better');

const WritingFeedbackSchema = z.object({
  strengths: z.string().describe('One or two genuine strengths, in Japanese'),
  structure: z.string().describe('Paragraph-structure feedback in Japanese, 2–3 sentences'),
  errors,
  vocab,
  ta:        band.describe('Task Achievement / Task Response'),
  cc:        band.describe('Coherence & Cohesion'),
  lr:        band.describe('Lexical Resource'),
  gra:       band.describe('Grammatical Range & Accuracy'),
  focus:     z.string().describe('The single most important improvement, in Japanese, 1–2 sentences'),
});

const SpeakingFeedbackSchema = z.object({
  strengths: z.string().describe('One or two genuine strengths, in Japanese'),
  errors,
  vocab,
  fc:        band.describe('Fluency & Coherence'),
  lr:        band.describe('Lexical Resource'),
  gra:       band.describe('Grammatical Range & Accuracy'),
  focus:     z.string().describe('The single most important improvement, in Japanese, 1–2 sentences'),
});

/* ── Errors ───────────────────────────────────────────────────── */

/** Thrown when Claude returned a response we cannot use as a grade. */
export class GradingError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'GradingError';
    this.status = status;
  }
}

/* ── Prompts ──────────────────────────────────────────────────── */

const scoring = (scale: string) => `Give the band a trained examiner would give, neither generous nor harsh, and use the whole scale from 4.0 to 9.0.

SCORING
- Judge each criterion separately against the scale below. The band is the highest level whose description the answer fully meets. Give a half band when it also shows some of the next level.
- Mistakes are normal below Band 9. Judge how often they occur and whether they get in the way, not whether there are any: a Band 8 answer still has occasional ones.

${scale}`;

const LANGUAGE = 'All explanatory text is written in Japanese for a Japanese learner; quoted phrases stay in English.';

/* ── Writing ──────────────────────────────────────────────────── */

const writingSystem = (taskType: 'task1' | 'task2', hasChart: boolean) => `You are an IELTS Writing examiner. ${scoring(WRITING_SCALE[taskType])}

CORRECTIONS ("errors")
- List only clear mistakes in grammar, word choice, word form, spelling or punctuation${hasChart ? ', or statements that contradict the chart data. You have the figures but not the picture, so do not correct the type of chart' : ''}.
- Correct English is not a mistake even if you would phrase it differently. If your explanation would have to admit that the original is acceptable, or only too strong or too informal, leave it out. Advice about ideas, examples, style or organisation belongs in "focus" or "structure".
- If there are fewer than three clear mistakes, list fewer.${taskType === 'task1' && !hasChart ? '\n- The chart data is not available to you, so do not judge or correct any figures.' : ''}

${LANGUAGE}`;

export interface WritingGradeInput {
  taskType:   'task1' | 'task2';
  prompt:     string;
  essay:      string;
  /** Task 1 only: the figures the candidate was shown. */
  chartData?: WritingTask1['chartData'];
}

/** The exact request the app sends, also used by `eval/` so it measures this one. */
export function writingRequest({ taskType, prompt, essay, chartData }: WritingGradeInput) {
  const wordCount = essay.trim().split(/\s+/).filter(Boolean).length;
  const taskDesc = taskType === 'task1'
    ? 'Academic Writing Task 1 (data description, minimum 150 words, 20 minutes)'
    : 'Academic Writing Task 2 (essay, minimum 250 words, 40 minutes)';

  const chart = chartData
    ? `CHART DATA:\n${[chartData.headers, ...chartData.rows].map(row => row.join(' | ')).join('\n')}\n\n`
    : '';

  const format = zodOutputFormat(WritingFeedbackSchema);
  const params: Anthropic.MessageCreateParamsNonStreaming = {
    model:      GRADING_MODEL,
    max_tokens: 8000,
    thinking:   { type: 'adaptive' },
    output_config: { effort: 'medium', format },
    system: writingSystem(taskType, chart !== ''),
    messages: [{
      role: 'user',
      content:
        `Grade the following IELTS ${taskDesc}.\n\n` +
        `TASK PROMPT:\n${prompt}\n\n` +
        chart +
        `STUDENT ESSAY (${wordCount} words):\n${essay}`,
    }],
  };
  const read = (response: Anthropic.Message): WritingFeedback => {
    const grade = readGrade(response, format);
    return { band: overallBand([grade.ta, grade.cc, grade.lr, grade.gra]), ...grade, ...checked(grade, essay) };
  };
  return { params, read };
}

export async function gradeWriting(input: WritingGradeInput): Promise<WritingFeedback> {
  const { params, read } = writingRequest(input);
  const grade = read(await client.messages.create(params));
  // Saved with the grade, so grades from an earlier grader are never corrected with this one's table.
  return { ...grade, examiner: examinerEstimate(grade.band) };
}

/* ── Speaking ─────────────────────────────────────────────────── */

const SPEAKING_SYSTEM = `You are an IELTS Speaking examiner. The candidate's speech has been transcribed to text, so pronunciation cannot be assessed. ${scoring(SPEAKING_SCALE)}

CORRECTIONS ("errors")
- List only clear mistakes in grammar, word choice or word form.
- Correct English is not a mistake even if you would phrase it differently. If your explanation would have to admit that the original is acceptable, leave it out. Contractions, fillers and informal words are normal in speech. Advice about ideas or style belongs in "focus".
- If there are fewer than three clear mistakes, list fewer.

${LANGUAGE}`;

export interface QAPair { question: string; answer: string; }

export interface SpeakingGradeInput {
  part:    1 | 2 | 3;
  qaPairs: QAPair[];
}

/** See `writingRequest`. */
export function speakingRequest({ part, qaPairs }: SpeakingGradeInput) {
  const partDesc = part === 1
    ? 'Part 1 (personal questions, short answers of roughly 30 seconds each)'
    : part === 2
    ? 'Part 2 (a 2-minute monologue from a cue card)'
    : 'Part 3 (abstract discussion questions, roughly 1 minute each)';

  const qaBlock = qaPairs.map((qa, i) => {
    const words = qa.answer.trim().split(/\s+/).filter(Boolean).length;
    return `Q${i + 1}: ${qa.question}\nA${i + 1} (${words} words): ${qa.answer}`;
  }).join('\n\n');

  const format = zodOutputFormat(SpeakingFeedbackSchema);
  const params: Anthropic.MessageCreateParamsNonStreaming = {
    model:      GRADING_MODEL,
    max_tokens: 8000,
    thinking:   { type: 'adaptive' },
    output_config: { effort: 'medium', format },
    system: SPEAKING_SYSTEM,
    messages: [{
      role: 'user',
      content:
        `Evaluate this IELTS ${partDesc} performance.` +
        (qaPairs.length > 1
          ? ` The candidate answered ${qaPairs.length} questions; assess the overall performance across all of them.`
          : '') +
        `\n\n${qaBlock}`,
    }],
  };
  const read = (response: Anthropic.Message): SpeakingFeedback => {
    const grade = readGrade(response, format);
    return {
      band: overallBand([grade.fc, grade.lr, grade.gra]),
      ...grade,
      ...checked(grade, qaPairs.map(qa => qa.answer).join('\n')),
    };
  };
  return { params, read };
}

export async function gradeSpeaking(input: SpeakingGradeInput): Promise<SpeakingFeedback> {
  const { params, read } = speakingRequest(input);
  return read(await client.messages.create(params));
}

/* ── Shared ───────────────────────────────────────────────────── */

/**
 * Keep only corrections and vocabulary that quote the answer and change it.
 * About 2% of corrections "quoted" words the candidate never wrote.
 */
function checked(grade: Pick<WritingFeedback, 'errors' | 'vocab'>, answer: string) {
  return {
    errors: grade.errors.filter(e => quoteFound(e.original, answer) && !['', e.original.trim()].includes(e.correction.trim())),
    vocab:  grade.vocab.filter(v => quoteFound(v.weak, answer)),
  };
}

/**
 * Check why the model stopped before reading what it wrote.
 *
 * This used to call `messages.parse()`, which JSON-parses the text as soon as
 * the response arrives. A grade cut off at `max_tokens` is truncated JSON, so
 * the SDK threw a generic parse error first and the stop-reason checks never
 * ran: the route answered 500 "Internal error" instead of saying the grade was
 * cut off. Parsing here, after the checks, keeps each failure distinct.
 */
function readGrade<T>(response: Anthropic.Message, format: { parse(content: string): T }): T {
  if (response.stop_reason === 'refusal') {
    throw new GradingError('The model declined to grade this text.', 502);
  }
  if (response.stop_reason === 'max_tokens') {
    throw new GradingError('The grade was cut off before completion.', 502);
  }
  const text = response.content.find((b): b is Anthropic.TextBlock => b.type === 'text')?.text;
  if (!text) {
    throw new GradingError('The model returned an unreadable grade.', 502);
  }
  try {
    return format.parse(text);
  } catch {
    throw new GradingError('The model returned an unreadable grade.', 502);
  }
}
