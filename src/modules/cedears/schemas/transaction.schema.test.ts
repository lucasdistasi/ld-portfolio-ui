import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { transactionSchema, type TransactionForm } from '@/modules/cedears/schemas/transaction.schema';

const NOW = new Date(2026, 9, 10, 12);

const validTransaction: TransactionForm = {
  ticker: 'BTC-USD',
  quantity: '2',
  type: 'BUY',
  subtotal: '1250.50',
  taxes: [{ name: 'Fee', amount: '1.25' }],
  brokerId: 'broker-1',
  date: '2026-10-09T12:00',
};

function parseWith(overrides: Record<string, unknown> = {}) {
  return transactionSchema.safeParse({ ...validTransaction, ...overrides });
}

function expectInvalidField(overrides: Record<string, unknown>, field: string) {
  const result = parseWith(overrides);
  expect(result.success).toBe(false);

  if (!result.success) {
    expect(result.error.issues.some((issue) => issue.path.join('.') === field)).toBe(true);
  }
}

describe('transactionSchema', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('accepts a complete valid transaction', () => {
    expect(transactionSchema.safeParse(validTransaction).success).toBe(true);
  });

  it('accepts taxes as an optional field', () => {
    expect(parseWith({ taxes: undefined }).success).toBe(true);
  });

  it('accepts both supported transaction types', () => {
    expect(parseWith({ type: 'SELL' }).success).toBe(true);
  });

  it('accepts a ticker at the 12-character limit', () => {
    expect(parseWith({ ticker: 'T'.repeat(12) }).success).toBe(true);
  });

  it.each([
    ['empty ticker', { ticker: '' }, 'ticker'],
    ['overlong ticker', { ticker: 'T'.repeat(13) }, 'ticker'],
    ['ticker with unsupported punctuation', { ticker: 'BRK/A' }, 'ticker'],
    ['zero quantity', { quantity: '0' }, 'quantity'],
    ['fractional quantity', { quantity: '1.5' }, 'quantity'],
    ['unsupported transaction type', { type: 'HOLD' }, 'type'],
    ['zero subtotal', { subtotal: '0' }, 'subtotal'],
    ['subtotal with excess precision', { subtotal: '1.999' }, 'subtotal'],
    ['empty broker ID', { brokerId: '' }, 'brokerId'],
    ['empty date', { date: '' }, 'date'],
    ['invalid date', { date: 'not-a-date' }, 'date'],
    ['date without a time', { date: '2026-10-09' }, 'date'],
    ['date with a timezone', { date: '2026-10-09T12:00:00.000Z' }, 'date'],
    ['impossible calendar date', { date: '2026-02-30T12:00' }, 'date'],
    ['invalid time', { date: '2026-10-09T25:00' }, 'date'],
    ['future date and time', { date: '2026-10-10T12:01' }, 'date'],
    ['empty tax name', { taxes: [{ name: '', amount: '1' }] }, 'taxes.0.name'],
    ['invalid tax amount', { taxes: [{ name: 'Fee', amount: '0' }] }, 'taxes.0.amount'],
  ])('rejects %s', (_description, overrides, field) => {
    expectInvalidField(overrides, field);
  });

  it('accepts a transaction dated exactly at the current time', () => {
    expect(parseWith({ date: '2026-10-10T12:00' }).success).toBe(true);
  });
});
