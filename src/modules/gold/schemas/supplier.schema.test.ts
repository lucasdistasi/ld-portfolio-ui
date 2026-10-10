import { describe, expect, it } from 'vitest';
import { addSupplierSchema } from '@/modules/gold/schemas/supplier.schema';

describe('addSupplierSchema', () => {
  it('accepts a name containing letters, numbers, and spaces', () => {
    expect(addSupplierSchema.safeParse({ name: 'Gold Supplier 42' }).success).toBe(true);
  });

  it('accepts the maximum allowed name length', () => {
    expect(addSupplierSchema.safeParse({ name: 'S'.repeat(32) }).success).toBe(true);
  });

  it.each([
    ['an empty name', ''],
    ['a whitespace-only name', '   '],
    ['a name longer than 32 characters', 'S'.repeat(33)],
    ['punctuation', 'Gold & Silver'],
  ])('rejects %s', (_description, name) => {
    expect(addSupplierSchema.safeParse({ name }).success).toBe(false);
  });
});
