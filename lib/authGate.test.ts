import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// `requireGrader` reads the session through `@/auth`, which would try to
// initialise Auth.js with real providers. Stub it so each test controls
// who is "signed in".
const authMock = vi.fn();
vi.mock('@/auth', () => ({ auth: () => authMock() }));

const { requireGrader } = await import('./authGate');

function signedInAs(email: string | null) {
  authMock.mockResolvedValue(email ? { user: { email } } : null);
}

describe('requireGrader', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('AUTH_SECRET', 'test-secret');
    vi.stubEnv('ALLOWED_EMAILS', 'owner@example.com');
    authMock.mockReset();
  });
  afterEach(() => vi.unstubAllEnvs());

  it('lets an allowlisted signed-in user through', async () => {
    signedInAs('owner@example.com');
    expect(await requireGrader()).toBeNull();
  });

  it('returns 401 when nobody is signed in', async () => {
    signedInAs(null);
    const res = await requireGrader();
    expect(res?.status).toBe(401);
    expect((await res!.json()).code).toBe('SIGN_IN');
  });

  it('returns 403 for a signed-in user who is not allowlisted', async () => {
    signedInAs('stranger@example.com');
    const res = await requireGrader();
    expect(res?.status).toBe(403);
    expect((await res!.json()).code).toBe('NOT_ALLOWED');
  });

  // Forgetting ALLOWED_EMAILS on deploy must lock grading down, not open it.
  it('returns 403 for everyone when the allowlist is empty', async () => {
    vi.stubEnv('ALLOWED_EMAILS', '');
    signedInAs('owner@example.com');
    expect((await requireGrader())?.status).toBe(403);
  });

  describe('local development without auth configured', () => {
    it('bypasses the gate so the app works with zero setup', async () => {
      vi.stubEnv('NODE_ENV', 'development');
      vi.stubEnv('AUTH_SECRET', '');
      signedInAs(null);
      expect(await requireGrader()).toBeNull();
      expect(authMock).not.toHaveBeenCalled();
    });

    it('still enforces the gate once AUTH_SECRET is set', async () => {
      vi.stubEnv('NODE_ENV', 'development');
      signedInAs(null);
      expect((await requireGrader())?.status).toBe(401);
    });
  });

  // The bypass must never apply in production, even with the secret missing —
  // otherwise a misconfigured deploy would hand out free grading.
  it('never bypasses in production, even without AUTH_SECRET', async () => {
    vi.stubEnv('AUTH_SECRET', '');
    signedInAs(null);
    expect((await requireGrader())?.status).toBe(401);
  });
});
