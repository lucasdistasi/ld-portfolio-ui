import { describe, expect, it } from 'vitest';
import { addPlatformSchema } from '@/modules/crypto/schemas/platform.schema';

describe('addPlatformSchema', () => {
  it('accepts a name containing letters, numbers, and spaces', () => {
    expect(addPlatformSchema.safeParse({ name: 'Platform 123' }).success).toBe(true);
  });

  it('accepts the maximum allowed name length', () => {
    expect(addPlatformSchema.safeParse({ name: 'P'.repeat(64) }).success).toBe(true);
  });

  it.each([
    ['an empty name', ''],
    ['a whitespace-only name', '   '],
    ['a name longer than 64 characters', 'P'.repeat(65)],
    ['punctuation', 'Platform & Co.'],
  ])('rejects %s', (_description, name) => {
    expect(addPlatformSchema.safeParse({ name }).success).toBe(false);
  });
});
