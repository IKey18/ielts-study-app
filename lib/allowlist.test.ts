import { describe, it, expect } from 'vitest';
import { parseAllowlist, isAllowedEmail } from './allowlist';

describe('parseAllowlist', () => {
  it('returns an empty set for a missing or blank variable', () => {
    expect(parseAllowlist(undefined).size).toBe(0);
    expect(parseAllowlist('').size).toBe(0);
    expect(parseAllowlist('  , ,').size).toBe(0);
  });

  it('splits on commas and trims whitespace', () => {
    const set = parseAllowlist(' a@x.com , b@y.com ');
    expect([...set]).toEqual(['a@x.com', 'b@y.com']);
  });

  it('normalizes to lower case', () => {
    expect(parseAllowlist('Me@Example.COM').has('me@example.com')).toBe(true);
  });
});

describe('isAllowedEmail', () => {
  const list = 'owner@example.com, friend@example.com';

  it('accepts a listed address regardless of case or padding', () => {
    expect(isAllowedEmail('owner@example.com', list)).toBe(true);
    expect(isAllowedEmail('  OWNER@example.com ', list)).toBe(true);
  });

  it('rejects an unlisted address', () => {
    expect(isAllowedEmail('stranger@example.com', list)).toBe(false);
  });

  // The whole point of the allowlist: a missing config must fail closed,
  // otherwise a deploy with the variable forgotten would let anyone grade.
  it('rejects everyone when the list is not configured', () => {
    expect(isAllowedEmail('owner@example.com', undefined)).toBe(false);
    expect(isAllowedEmail('owner@example.com', '')).toBe(false);
  });

  it('rejects null and empty emails', () => {
    expect(isAllowedEmail(null, list)).toBe(false);
    expect(isAllowedEmail(undefined, list)).toBe(false);
    expect(isAllowedEmail('', list)).toBe(false);
  });

  // A lookalike must not pass on a prefix/substring check.
  it('does not match partial addresses', () => {
    expect(isAllowedEmail('owner@example.com.evil.net', list)).toBe(false);
    expect(isAllowedEmail('xowner@example.com', list)).toBe(false);
  });
});
