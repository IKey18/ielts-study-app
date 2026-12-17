import Anthropic from '@anthropic-ai/sdk';
import { isAllowedOrigin } from '@/lib/apiGuard';
import { requireGrader } from '@/lib/authGate';
import { gradeWriting, GradingError, type WritingGradeInput } from '@/lib/grading';

// Grading takes 10–20s; lift Vercel's default function timeout.
export const maxDuration = 60;

const isTextRow = (v: unknown) => Array.isArray(v) && v.every(cell => typeof cell === 'string');

function isChartData(v: unknown): v is WritingGradeInput['chartData'] {
  if (v === undefined) return true;
  if (typeof v !== 'object' || v === null) return false;
  const { headers, rows } = v as { headers?: unknown; rows?: unknown };
  return isTextRow(headers) && Array.isArray(rows) && rows.every(isTextRow);
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return Response.json({ error: 'Forbidden' }, { status: 403 });
  }
  const denied = await requireGrader();
  if (denied) return denied;

  let body: { essay?: unknown; taskType?: unknown; prompt?: unknown; chartData?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const { essay, taskType, prompt, chartData } = body;
  if (typeof essay !== 'string' || essay.trim().length < 20) {
    return Response.json({ error: 'Essay too short' }, { status: 400 });
  }
  if (taskType !== 'task1' && taskType !== 'task2') {
    return Response.json({ error: 'Invalid taskType' }, { status: 400 });
  }
  if (typeof prompt !== 'string' || !prompt.trim()) {
    return Response.json({ error: 'Missing prompt' }, { status: 400 });
  }
  if (!isChartData(chartData)) {
    return Response.json({ error: 'Invalid chartData' }, { status: 400 });
  }

  try {
    const feedback = await gradeWriting({ essay, taskType, prompt, chartData });
    return Response.json(feedback);
  } catch (err) {
    if (err instanceof GradingError) {
      return Response.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof Anthropic.RateLimitError) {
      return Response.json({ error: 'Rate limited — try again shortly' }, { status: 429 });
    }
    if (err instanceof Anthropic.APIError) {
      console.error('[writing/grade] API error', err.status, err.message);
      return Response.json({ error: 'Grading service unavailable' }, { status: 502 });
    }
    console.error('[writing/grade]', err);
    return Response.json({ error: 'Internal error' }, { status: 500 });
  }
}
