import type { SpeakingFeedback, WritingFeedback } from '@/types';
import raw from './grading-samples.json';

/**
 * Real grades saved by `scripts/grade-samples.mjs`, shown on `/samples`.
 *
 * AI grading stays limited to the owner; this is how everyone else gets to see
 * what it produces. Importing a file keeps the page unable to spend API credit.
 */
interface GradingSamples {
  model:    string;
  gradedOn: string;
  writing:  { taskId: string; prompt: string; answer: string; feedback: WritingFeedback };
  speaking: {
    part: number; topic: string; question: string; points: string[];
    answer: string; feedback: SpeakingFeedback;
  };
}

export const GRADING_SAMPLES: GradingSamples = raw;
