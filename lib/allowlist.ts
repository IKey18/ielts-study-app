/**
 * Who may spend the owner's Claude credit.
 *
 * `ALLOWED_EMAILS` is a comma-separated list of Google account emails.
 * Matching is case-insensitive and ignores surrounding whitespace.
 * An empty or missing list allows nobody — the safe default for production.
 */
export function parseAllowlist(raw: string | undefined): Set<string> {
  if (!raw) return new Set();
  return new Set(
    raw
      .split(',')
      .map(e => e.trim().toLowerCase())
      .filter(e => e.length > 0),
  );
}

export function isAllowedEmail(email: string | null | undefined, raw = process.env.ALLOWED_EMAILS): boolean {
  if (!email) return false;
  return parseAllowlist(raw).has(email.trim().toLowerCase());
}
