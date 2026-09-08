import { auth } from '@/auth';
import { isAllowedOrigin } from '@/lib/apiGuard';
import { mergeEnvelopes } from '@/lib/sync/merge';
import { readSnapshot, writeSnapshot, isSyncConfigured } from '@/lib/sync/store';
import { parseEnvelope } from '@/lib/sync/validate';

/**
 * Cross-device sync.
 *
 * Unlike the grading routes this is open to any signed-in account: storing a
 * few kilobytes per person costs nothing, while spending the owner's Claude
 * credit does. Data is keyed by the signed-in email, so one account's snapshot
 * is never reachable from another.
 */

/** Roughly 40k studied cards — far past any real user, well under Neon's row limits. */
const MAX_BODY_BYTES = 2_000_000;

async function requireUserId(): Promise<string | Response> {
  const session = await auth();
  const key = session?.user?.syncKey;
  if (!key) {
    return Response.json({ error: 'SIGN_IN', message: 'Sign in to sync.' }, { status: 401 });
  }
  return key;
}

function unconfigured() {
  return Response.json(
    { error: 'SYNC_DISABLED', message: 'Sync is not configured on this deployment.' },
    { status: 503 },
  );
}

export async function GET(request: Request) {
  if (!isAllowedOrigin(request)) return Response.json({ error: 'Forbidden' }, { status: 403 });
  if (!isSyncConfigured()) return unconfigured();

  const userId = await requireUserId();
  if (typeof userId !== 'string') return userId;

  try {
    return Response.json({ snapshot: await readSnapshot(userId) });
  } catch (err) {
    console.error('[sync] read failed', err);
    return Response.json({ error: 'Sync unavailable' }, { status: 502 });
  }
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) return Response.json({ error: 'Forbidden' }, { status: 403 });
  if (!isSyncConfigured()) return unconfigured();

  const userId = await requireUserId();
  if (typeof userId !== 'string') return userId;

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return Response.json({ error: 'Snapshot too large' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const incoming = parseEnvelope(body);
  if (!incoming) {
    return Response.json({ error: 'Malformed snapshot' }, { status: 400 });
  }

  try {
    // Merge against what is stored rather than overwriting it, so a device that
    // has been offline for a week still contributes its work instead of
    // discarding whatever the other device did meanwhile.
    const stored = await readSnapshot(userId);
    const merged = stored ? mergeEnvelopes(stored, incoming) : incoming;
    await writeSnapshot(userId, merged);
    return Response.json({ snapshot: merged });
  } catch (err) {
    console.error('[sync] write failed', err);
    return Response.json({ error: 'Sync unavailable' }, { status: 502 });
  }
}
