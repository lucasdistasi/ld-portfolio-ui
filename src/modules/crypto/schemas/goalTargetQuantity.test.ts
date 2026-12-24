import { describe, expect, it } from 'vitest';
import { getGoalTargetQuantityError } from './goalTargetQuantity';

describe('getGoalTargetQuantityError', () => {
  it.each(['', 'abc', '1.2.3'])('requires a valid decimal value: %s', (value) => {
    expect(getGoalTargetQuantityError(value)).toBe('Enter a valid goal quantity.');
  });

  it.each(['0', '-1', '-0.25'])('requires a value greater than zero: %s', (value) => {
    expect(getGoalTargetQuantityError(value)).toBe('Goal quantity must be greater than zero.');
  });

  it.each(['100000000000000000000', '0.0000000000000000001'])(
    'rejects values exceeding backend precision limits: %s',
    (value) => {
      expect(getGoalTargetQuantityError(value)).toBe(
        'Goal quantity must have at most 20 integer digits and 18 decimal places.',
      );
    },
  );

  it('accepts a positive value at the backend precision limits', () => {
    expect(getGoalTargetQuantityError('99999999999999999999.123456789012345678')).toBeNull();
  });

  it('counts significant integer digits like the backend', () => {
    expect(getGoalTargetQuantityError('000000000000000000001.25')).toBeNull();
  });
});
