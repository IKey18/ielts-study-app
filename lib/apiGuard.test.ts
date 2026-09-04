import { describe, it, expect } from 'vitest';
import { isAllowedOrigin } from './apiGuard';

function req(headers: Record<string, string>): Request {
  return new Request('https://ielts.example.com/api/writing/grade', {
    method: 'POST',
    headers,
  });
}

describe('isAllowedOrigin', () => {
  describe('same-origin requests', () => {
    it('allows a request whose Origin matches the host', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        origin: 'https://ielts.example.com',
      }))).toBe(true);
    });

    it('allows local development', () => {
      expect(isAllowedOrigin(req({
        host: 'localhost:3000',
        origin: 'http://localhost:3000',
      }))).toBe(true);
    });

    it('falls back to Referer when Origin is absent', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        referer: 'https://ielts.example.com/writing',
      }))).toBe(true);
    });
  });

  describe('cross-origin requests', () => {
    it('rejects a different host', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        origin: 'https://evil.example.com',
      }))).toBe(false);
    });

    // The guard exists to stop someone else spending the owner's API credit,
    // so a lookalike subdomain must not slip through a prefix/suffix check.
    it('rejects a lookalike subdomain', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        origin: 'https://ielts.example.com.evil.net',
      }))).toBe(false);
    });

    it('rejects a different port on the same hostname', () => {
      expect(isAllowedOrigin(req({
        host: 'localhost:3000',
        origin: 'http://localhost:4000',
      }))).toBe(false);
    });

    it('rejects a cross-origin Referer', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        referer: 'https://evil.example.com/attack',
      }))).toBe(false);
    });
  });

  describe('malformed or missing headers', () => {
    it('rejects a request with neither Origin nor Referer', () => {
      expect(isAllowedOrigin(req({ host: 'ielts.example.com' }))).toBe(false);
    });

    it('rejects an unparseable Origin', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        origin: 'not-a-url',
      }))).toBe(false);
    });

    it('rejects an unparseable Referer', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        referer: ':::::',
      }))).toBe(false);
    });

    it('prefers Origin over Referer when both are present', () => {
      expect(isAllowedOrigin(req({
        host: 'ielts.example.com',
        origin: 'https://evil.example.com',
        referer: 'https://ielts.example.com/writing',
      }))).toBe(false);
    });
  });
});
