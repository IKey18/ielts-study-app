import { neon, type NeonQueryFunction } from '@neondatabase/serverless';
import type { SyncEnvelope } from './types';

/**
 * Postgres (Neon) storage for cross-device sync.
 *
 * `DATABASE_URL` is optional on purpose. Without it the app builds and runs
 * exactly as it did before sync existed — every page works, data simply stays
 * on the device. That keeps local development and a fresh deploy zero-setup,
 * the same bargain `AUTH_SECRET` makes for auth.
 */
export function isSyncConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

type Sql = NeonQueryFunction<false, false>;

let connecting: Promise<Sql> | null = null;

/**
 * Connect, and create the table on first use.
 *
 * One `create table if not exists` per server instance is cheap and means the
 * project has no migration step to forget: pointing it at an empty database is
 * all the setup there is. A failure clears the cache so the next request
 * retries rather than being stuck with a rejected promise.
 */
function connect(): Promise<Sql> {
  const existing = connecting;
  if (existing) return existing;

  const started = (async (): Promise<Sql> => {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    const sql = neon(url);
    await sql`
      create table if not exists sync_state (
        user_id    text        primary key,
        payload    jsonb       not null,
        updated_at timestamptz not null,
        synced_at  timestamptz not null default now()
      )
    `;
    return sql;
  })();

  connecting = started;
  // Forget a failed attempt so the next request reconnects instead of being
  // handed the same rejected promise forever.
  started.catch(() => { if (connecting === started) connecting = null; });
  return started;
}

export async function readSnapshot(userId: string): Promise<SyncEnvelope | null> {
  const sql = await connect();
  const rows = await sql`
    select payload, updated_at from sync_state where user_id = ${userId}
  ` as { payload: SyncEnvelope['payload']; updated_at: Date }[];

  const row = rows[0];
  if (!row) return null;
  return { payload: row.payload, updatedAt: new Date(row.updated_at).toISOString() };
}

export async function writeSnapshot(userId: string, snapshot: SyncEnvelope): Promise<void> {
  const sql = await connect();
  await sql`
    insert into sync_state (user_id, payload, updated_at, synced_at)
    values (${userId}, ${JSON.stringify(snapshot.payload)}::jsonb, ${snapshot.updatedAt}, now())
    on conflict (user_id) do update
      set payload    = excluded.payload,
          updated_at = excluded.updated_at,
          synced_at  = now()
  `;
}
