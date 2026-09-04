import Anthropic from '@anthropic-ai/sdk';
import { isAllowedOrigin } from '@/lib/apiGuard';
import { requireGrader } from '@/lib/authGate';
import { gradeSpeaking, GradingError, type QAPair } from '@/lib/grading';

// Grading takes 10–20s; lift Vercel's default function timeout.
export const maxDuration = 60;

function isQAPair(v: unknown): v is QAPair {
  return typeof v === 'object' && v !== null
    && typeof (v as QAPair).question === 'string'
    && typeof (v as QAPair).answer === 'string';
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  const denied = await requireGrader();
  if (denied) return denied;

  let body: { part?: unknown; qaPairs?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { part, qaPairs } = body;
  if (part !== 1 && part !== 2 && part !== 3) {
    return Response.json({ error: 'Invalid part' }, { status: 400 });
  }
  if (!Array.isArray(qaPairs) || !qaPairs.every(isQAPair)) {
    return Response.json({ error: 'Invalid qaPairs' }, { status: 400 });
  }
  const answered = qaPairs.filter(qa => qa.answer.trim().length >= 5);
  if (answered.length === 0) {
    return Response.json({ error: 'Answers too short' }, { status: 400 });
  }

  try {
    const feedback = await gradeSpeaking({ part, qaPairs: answered });
    return Response.json(feedback);
  } catch (err) {
    if (err instanceof GradingError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'Rate limited — try again shortly' }, { status: 429 });
    }
    if (err instanceof Anthropic.APIError) {
      console.error('[speaking/grade] API error', err.status, err.message);
      return Response.json({ error: 'Grading service unavailable' }, { status: 502 });
    }
    console.error('[speaking/grade]', err);
    return Response.json({ error: 'Internal error' }, { status: 500 });
  }
}
