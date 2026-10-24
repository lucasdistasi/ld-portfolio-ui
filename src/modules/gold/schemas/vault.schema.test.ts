import { describe, expect, it } from 'vitest';
import { addVaultSchema } from '@/modules/gold/schemas/vault.schema';

describe('addVaultSchema', () => {
  it('accepts a name containing letters, numbers, and spaces', () => {
    expect(addVaultSchema.safeParse({ name: 'Home Safe 42' }).success).toBe(true);
  });

  it('accepts the maximum allowed name length', () => {
    expect(addVaultSchema.safeParse({ name: 'S'.repeat(64) }).success).toBe(true);
  });

  it.each([
    ['an empty name', ''],
    ['a whitespace-only name', '   '],
    ['a name longer than 64 characters', 'S'.repeat(65)],
    ['punctuation', 'Gold & Silver'],
  ])('rejects %s', (_description, name) => {
    expect(addVaultSchema.safeParse({ name }).success).toBe(false);
  });

  it('trims a valid name before submission', () => {
    const result = addVaultSchema.safeParse({ name: '  Home Safe  ' });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe('Home Safe');
    }
  });
});
