import { describe, expect, it } from 'vitest';
import {
  addDecimalStrings,
  compareDecimalStrings,
  isPositiveDecimalWithinPrecision,
  subtractDecimalStrings,
} from './transactionAmountMath';

describe('subtractDecimalStrings', () => {
  it('subtracts fees without floating-point rounding', () => {
    expect(subtractDecimalStrings('33.3', '0.0333')).toBe('33.2667');
    expect(subtractDecimalStrings('0.0158', '0.0000158')).toBe('0.0157842');
  });

  it('returns null for invalid values or a fee greater than the gross amount', () => {
    expect(subtractDecimalStrings('not-a-number', '0.1')).toBeNull();
    expect(subtractDecimalStrings('0.01', '0.02')).toBeNull();
  });
});

describe('decimal string validation and comparison', () => {
  it('compares precise decimal values without floating-point rounding', () => {
    expect(compareDecimalStrings('0.100000000000000001', '0.1')).toBe(1);
    expect(compareDecimalStrings('1.000', '1')).toBe(0);
    expect(compareDecimalStrings('0.009', '0.01')).toBe(-1);
  });

  it('adds decimal values without floating-point rounding', () => {
    expect(addDecimalStrings('0.1', '0.2')).toBe('0.3');
    expect(addDecimalStrings('0.100000000000000001', '0.000000000000000009')).toBe('0.10000000000000001');
  });

  it('matches the backend positive decimal precision limits', () => {
    expect(isPositiveDecimalWithinPrecision('0.000000000000000001')).toBe(true);
    expect(isPositiveDecimalWithinPrecision('0.0000000000000000001')).toBe(false);
    expect(isPositiveDecimalWithinPrecision('99999999999999999999')).toBe(true);
    expect(isPositiveDecimalWithinPrecision('100000000000000000000')).toBe(false);
    expect(isPositiveDecimalWithinPrecision('0')).toBe(false);
    expect(isPositiveDecimalWithinPrecision('1e-18')).toBe(true);
    expect(isPositiveDecimalWithinPrecision('1e-19')).toBe(false);
  });
});
