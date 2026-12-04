import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import type { WritingFeedback, SpeakingFeedback } from '@/types';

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

const band = z.number().describe('IELTS band, 4.0–9.0 in 0.5 steps');

const ErrorItem = z.object({
  original:    z.string().describe('Exact phrase copied from the candidate text'),
  correction:  z.string().describe('Corrected version'),
  explanation: z.string().describe('Why, in Japanese'),
});

const VocabItem = z.object({
  weak:   z.string().describe('Word or phrase the candidate used'),
  strong: z.string().describe('More precise / academic / natural alternative'),
});

const WritingFeedbackSchema = z.object({
  band:      band.describe('Overall band: average of TA, CC, LR, GRA rounded to nearest 0.5'),
  ta:        band.describe('Task Achievement / Task Response'),
  cc:        band.describe('Coherence & Cohesion'),
  lr:        band.describe('Lexical Resource'),
  gra:       band.describe('Grammatical Range & Accuracy'),
  focus:     z.string().describe('The single most important improvement, in Japanese, 1–2 sentences'),
  errors:    z.array(ErrorItem).describe('Three most impactful errors'),
  vocab:     z.array(VocabItem).describe('Three vocabulary upgrades'),
  structure: z.string().describe('Paragraph-structure feedback in Japanese, 2–3 sentences'),
  strengths: z.string().describe('One or two genuine strengths, in Japanese'),
});

const SpeakingFeedbackSchema = z.object({
  band:      band.describe('Overall band: average of FC, LR, GRA rounded to nearest 0.5'),
  fc:        band.describe('Fluency & Coherence'),
  lr:        band.describe('Lexical Resource'),
  gra:       band.describe('Grammatical Range & Accuracy'),
  focus:     z.string().describe('The single most important improvement, in Japanese, 1–2 sentences'),
  errors:    z.array(ErrorItem).describe('Three most impactful errors'),
  vocab:     z.array(VocabItem).describe('Three vocabulary upgrades toward more natural or advanced phrasing'),
  strengths: z.string().describe('One or two genuine strengths, in Japanese'),
});

/* ── Errors ───────────────────────────────────────────────────── */

/** Thrown when Claude returned a response we cannot use as a grade. */
export class GradingError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'GradingError';
  }
}

/* ── Writing ──────────────────────────────────────────────────── */

const WRITING_SYSTEM = `You are an expert IELTS Writing examiner applying the official public band descriptors.
Score each criterion from 4.0 to 9.0 in 0.5 increments. Be honest and strict; do not inflate.
All explanatory text is written in Japanese for a Japanese learner; quoted phrases stay in English.`;

export interface WritingGradeInput {
  taskType: 'task1' | 'task2';
  prompt:   string;
  essay:    string;
}

export async function gradeWriting({ taskType, prompt, essay }: WritingGradeInput): Promise<WritingFeedback> {
  const wordCount = essay.trim().split(/\s+/).filter(Boolean).length;
  const taskDesc = taskType === 'task1'
    ? 'Academic Writing Task 1 (data description, minimum 150 words, 20 minutes)'
    : 'Academic Writing Task 2 (essay, minimum 250 words, 40 minutes)';

  const format = zodOutputFormat(WritingFeedbackSchema);
  const response = await client.messages.create({
    model:      GRADING_MODEL,
    max_tokens: 8000,
    thinking:   { type: 'adaptive' },
    output_config: { effort: 'medium', format },
    system: WRITING_SYSTEM,
    messages: [{
      role: 'user',
      content:
        `Grade the following IELTS ${taskDesc}.\n\n` +
        `TASK PROMPT:\n${prompt}\n\n` +
        `STUDENT ESSAY (${wordCount} words):\n${essay}`,
    }],
  });

  return readGrade(response, format);
}

/* ── Speaking ─────────────────────────────────────────────────── */

const SPEAKING_SYSTEM = `You are an IELTS Speaking examiner applying the official public band descriptors.
The candidate's speech has been transcribed to text, so pronunciation cannot be assessed:
score only Fluency & Coherence, Lexical Resource, and Grammatical Range & Accuracy.
Score each from 4.0 to 9.0 in 0.5 increments. Be honest — Japanese learners typically score 5.0–7.0.
All explanatory text is written in Japanese for a Japanese learner; quoted phrases stay in English.`;

export interface QAPair { question: string; answer: string; }

export interface SpeakingGradeInput {
  part:    1 | 2 | 3;
  qaPairs: QAPair[];
}

export async function gradeSpeaking({ part, qaPairs }: SpeakingGradeInput): Promise<SpeakingFeedback> {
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
  const response = await client.messages.create({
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
  });

  return readGrade(response, format);
}

/* ── Shared ───────────────────────────────────────────────────── */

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
