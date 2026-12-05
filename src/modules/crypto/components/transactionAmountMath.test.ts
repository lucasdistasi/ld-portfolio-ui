import { describe, expect, it } from 'vitest';
import { subtractDecimalStrings } from './transactionAmountMath';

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
