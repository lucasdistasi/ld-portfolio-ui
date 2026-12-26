import { describe, expect, it } from 'vitest';
import { brokerSchema } from '@/modules/cedears/schemas/broker.schema';

describe('brokerSchema', () => {
  it('accepts a name containing letters, numbers, and spaces', () => {
    expect(brokerSchema.safeParse({ name: 'Broker 123' }).success).toBe(true);
  });

  it('accepts the maximum allowed name length', () => {
    expect(brokerSchema.safeParse({ name: 'B'.repeat(32) }).success).toBe(true);
  });

  it.each([
    ['an empty name', ''],
    ['a whitespace-only name', '   '],
    ['a name longer than 32 characters', 'B'.repeat(33)],
    ['punctuation', 'Broker & Co.'],
  ])('rejects %s', (_description, name) => {
    expect(brokerSchema.safeParse({ name }).success).toBe(false);
  });
});
