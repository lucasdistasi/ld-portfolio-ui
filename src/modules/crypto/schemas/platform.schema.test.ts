import { describe, expect, it } from 'vitest';
import { platformSchema } from '@/modules/crypto/schemas/platform.schema';

describe('platformSchema', () => {
  it('accepts a name containing letters, numbers, and spaces', () => {
    expect(platformSchema.safeParse({ name: 'Platform 123' }).success).toBe(true);
  });

  it('accepts the maximum allowed name length', () => {
    expect(platformSchema.safeParse({ name: 'P'.repeat(64) }).success).toBe(true);
  });

  it.each([
    ['an empty name', ''],
    ['a whitespace-only name', '   '],
    ['a name longer than 64 characters', 'P'.repeat(65)],
    ['punctuation', 'Platform & Co.'],
  ])('rejects %s', (_description, name) => {
    expect(platformSchema.safeParse({ name }).success).toBe(false);
  });
});
