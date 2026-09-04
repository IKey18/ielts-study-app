/**
 * Lightweight same-origin guard for API routes.
 * Prevents random external callers from burning through the Anthropic quota.
 * Allows: requests whose Origin matches the request host, or no Origin header
 * (server-side / curl with no Origin — unlikely from a browser cross-site).
 */
export function isAllowedOrigin(request: Request): boolean {
  const host = request.headers.get('host');
  if (!host) return false;

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }

  // No Origin header: check Referer instead (covers some browsers / older clients)
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).host === host;
    } catch {
      return false;
    }
  }

  // No Origin and no Referer — reject (cross-site fetches normally send one).
  return false;
}
