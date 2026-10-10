import { describe, expect, it } from 'vitest';
import { positiveDecimal, positiveInteger } from '@/shared/schemas/positiveDecimal';

const TWELVE_DIGIT_MAX = '9'.repeat(12);
const THIRTEEN_DIGIT_OVERFLOW = '9'.repeat(13);

describe('positiveDecimal', () => {
  const schema = positiveDecimal(12, 'Amount');

  it('accepts a positive integer string', () => {
    expect(schema.safeParse('1').success).toBe(true);
  });

  it('accepts a positive decimal with up to 2 fractional digits', () => {
    expect(schema.safeParse('0.5').success).toBe(true);
    expect(schema.safeParse('0.05').success).toBe(true);
  });

  it('accepts the maximum integer length', () => {
    expect(schema.safeParse(TWELVE_DIGIT_MAX).success).toBe(true);
  });

  it('accepts the maximum precision with 2 fractional digits', () => {
    expect(schema.safeParse('0.99').success).toBe(true);
    expect(schema.safeParse(`${TWELVE_DIGIT_MAX}.99`).success).toBe(true);
  });

  it('rejects zero', () => {
    const result = schema.safeParse('0');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => /greater than zero/.test(i.message))).toBe(true);
    }
  });

  it('rejects zero decimals', () => {
    const result = schema.safeParse('0.00');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => /greater than zero/.test(i.message))).toBe(true);
    }
  });

  it('rejects leading-zero zero like 00.00', () => {
    expect(schema.safeParse('00.00').success).toBe(false);
  });

  it('rejects more than 2 fractional digits', () => {
    expect(schema.safeParse('1.999').success).toBe(false);
  });

  it('rejects integer length overflow', () => {
    expect(schema.safeParse(THIRTEEN_DIGIT_OVERFLOW).success).toBe(false);
  });

  it('rejects negative values', () => {
    expect(schema.safeParse('-1').success).toBe(false);
  });

  it('rejects non-numeric input', () => {
    expect(schema.safeParse('abc').success).toBe(false);
  });

  it.each(['', ' ', '+1', '-0.5', '1.', '1.000', '1e3', '1,000'])('rejects malformed decimal input %j', (value) => {
    expect(schema.safeParse(value).success).toBe(false);
  });

  it('retains the configured label in the shape error message', () => {
    const labeled = positiveDecimal(8, 'Grams');
    const result = labeled.safeParse('1.999');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => /Grams/.test(i.message))).toBe(true);
    }
  });
});

describe('positiveInteger', () => {
  const schema = positiveInteger('Quantity');

  it('accepts a positive whole number', () => {
    expect(schema.safeParse('1').success).toBe(true);
    expect(schema.safeParse('42').success).toBe(true);
  });

  it('rejects zero', () => {
    const result = schema.safeParse('0');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => /greater than zero/.test(i.message))).toBe(true);
    }
  });

  it('rejects decimals', () => {
    expect(schema.safeParse('1.5').success).toBe(false);
    expect(schema.safeParse('0.00').success).toBe(false);
  });

  it('rejects negative values', () => {
    expect(schema.safeParse('-1').success).toBe(false);
  });

  it('rejects non-numeric input', () => {
    expect(schema.safeParse('abc').success).toBe(false);
  });

  it.each(['', ' ', '+1', '1.0', '1e3', '1,000'])('rejects malformed integer input %j', (value) => {
    expect(schema.safeParse(value).success).toBe(false);
  });

  it('rejects an integer string too large to represent as a finite number', () => {
    expect(schema.safeParse('9'.repeat(400)).success).toBe(false);
  });

  it('retains the configured label in the shape error message', () => {
    const labeled = positiveInteger('Subtotal');
    const result = labeled.safeParse('abc');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => /Subtotal/.test(i.message))).toBe(true);
    }
  });
});
