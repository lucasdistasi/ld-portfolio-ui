import { describe, expect, it } from 'vitest';
import { getPriceTargetPriceError } from './priceTargetPrice.ts';

describe('getPriceTargetPriceError', () => {
  it.each(['', 'abc', '1e3', '.'])('rejects invalid target price: %s', (value) => {
    expect(getPriceTargetPriceError(value)).toBe('Enter a valid target price.');
  });

  it.each(['0', '-0.01'])('rejects non-positive target price: %s', (value) => {
    expect(getPriceTargetPriceError(value)).toBe('Target price must be greater than zero.');
  });

  it.each(['100000000000000000000', '0.1234567890123456789'])(
    'rejects target price beyond backend precision limits: %s',
    (value) => {
      expect(getPriceTargetPriceError(value)).toBe(
        'Target price must have at most 20 integer digits and 18 decimal places.',
      );
    },
  );

  it.each(['0.00000001', '99999999999999999999.123456789012345678'])('accepts valid target price: %s', (value) => {
    expect(getPriceTargetPriceError(value)).toBeNull();
  });
});
