import { describe, expect, it } from 'vitest';
import { isDateInRange } from '@/shared/utils/isDateInRange';

describe('isDateInRange', () => {
  it('includes both date-range endpoints', () => {
    expect(isDateInRange('2026-01-01', '2026-01-01', '2026-01-31')).toBe(true);
    expect(isDateInRange('2026-01-31', '2026-01-01', '2026-01-31')).toBe(true);
  });

  it('excludes dates before the start or after the end', () => {
    expect(isDateInRange('2025-12-31', '2026-01-01', '2026-01-31')).toBe(false);
    expect(isDateInRange('2026-02-01', '2026-01-01', '2026-01-31')).toBe(false);
  });

  it('supports an open-ended range', () => {
    expect(isDateInRange('2026-01-15', '2026-01-01')).toBe(true);
    expect(isDateInRange('2026-01-15', undefined, '2026-01-31')).toBe(true);
    expect(isDateInRange('2026-01-15')).toBe(true);
  });

  it('compares calendar dates when input contains a time', () => {
    expect(isDateInRange('2026-01-31T23:59:59.999Z', '2026-01-31', '2026-01-31')).toBe(true);
  });
});
