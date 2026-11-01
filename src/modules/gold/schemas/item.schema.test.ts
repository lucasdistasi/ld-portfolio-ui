import { describe, expect, it } from 'vitest';
import { addItemSchema } from '@/modules/gold/schemas/item.schema';
import type { AddItemForm } from '@/modules/gold/schemas/item.schema';

const validItem: AddItemForm = {
  grams: '12.5',
  karat: 24,
  arsPrice: '200000.00',
  usdPrice: '200.00',
  currency: 'ARS',
  transactionType: 'BUY',
  date: '2026-10-09',
  description: 'Gold bar',
  type: 'BAR',
  vaultId: '00000000-0000-4000-8000-000000000001',
  supplier: 'Casa de Moneda',
};

function parseWith(overrides: Record<string, unknown> = {}) {
  return addItemSchema.safeParse({ ...validItem, ...overrides });
}

function expectInvalidField(overrides: Record<string, unknown>, field: string) {
  const result = parseWith(overrides);
  expect(result.success).toBe(false);

  if (!result.success) {
    expect(result.error.issues.some((issue) => issue.path[0] === field)).toBe(true);
  }
}

describe('addItemSchema', () => {
  it('accepts a complete valid item', () => {
    expect(addItemSchema.safeParse(validItem).success).toBe(true);
  });

  it('accepts a date in yyyy-MM-dd format', () => {
    expect(parseWith({ date: '2026-10-09' }).success).toBe(true);
  });

  it('trims supplier text before submission', () => {
    const result = parseWith({ supplier: '  Casa de Moneda  ' });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.supplier).toBe('Casa de Moneda');
    }
  });

  it.each([
    ['22-karat gold', { karat: 22 }],
    ['24-karat gold', { karat: 24 }],
    ['USD pricing', { currency: 'USD' }],
    ['a sell transaction', { transactionType: 'SELL' }],
    ['a coin', { type: 'COIN' }],
  ])('accepts %s', (_description, overrides) => {
    expect(parseWith(overrides).success).toBe(true);
  });

  it.each([
    ['grams at the 8-digit limit', { grams: '9'.repeat(8) }],
    ['ARS price at the 14-digit limit', { arsPrice: '9'.repeat(14) }],
    ['USD price at the 14-digit limit', { usdPrice: '9'.repeat(14) }],
  ])('accepts %s', (_description, overrides) => {
    expect(parseWith(overrides).success).toBe(true);
  });

  it.each([
    ['grams', { grams: '0' }, 'grams'],
    ['grams exceeding 8 integer digits', { grams: '1'.repeat(9) }, 'grams'],
    ['invalid karat', { karat: 20 }, 'karat'],
    ['fractional karat', { karat: 22.5 }, 'karat'],
    ['missing karat', { karat: undefined }, 'karat'],
    ['string karat', { karat: '22' }, 'karat'],
    ['ARS price', { arsPrice: '-1' }, 'arsPrice'],
    ['ARS price exceeding 14 integer digits', { arsPrice: '1'.repeat(15) }, 'arsPrice'],
    ['USD price', { usdPrice: '1.999' }, 'usdPrice'],
    ['USD price exceeding 14 integer digits', { usdPrice: '1'.repeat(15) }, 'usdPrice'],
    ['currency', { currency: 'EUR' }, 'currency'],
    ['transaction type', { transactionType: 'TRADE' }, 'transactionType'],
    ['missing date', { date: '' }, 'date'],
    ['date in a different format', { date: '10/09/2026' }, 'date'],
    ['invalid calendar date', { date: '2026-02-30' }, 'date'],
    ['missing description', { description: '' }, 'description'],
    ['overlong description', { description: 'D'.repeat(65) }, 'description'],
    ['item type', { type: 'JEWELRY' }, 'type'],
    ['missing vault', { vaultId: '' }, 'vaultId'],
    ['invalid vault ID', { vaultId: 'not-a-uuid' }, 'vaultId'],
    ['missing supplier', { supplier: '' }, 'supplier'],
    ['blank supplier', { supplier: '   ' }, 'supplier'],
    ['overlong supplier', { supplier: 'S'.repeat(65) }, 'supplier'],
    ['supplier with unsupported characters', { supplier: 'Gold & Silver' }, 'supplier'],
  ])('rejects an invalid %s', (_description, overrides, field) => {
    expectInvalidField(overrides, field);
  });
});
