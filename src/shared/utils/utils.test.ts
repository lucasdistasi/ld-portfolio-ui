import { describe, expect, it } from 'vitest';
import { formatDate } from '@/shared/utils/utils';

describe('formatDate', () => {
  it('formats a date-only value in the configured locale', () => {
    expect(formatDate('2026-10-09')).toBe('Oct 9, 2026');
  });

  it('uses the calendar date when the input also contains a time', () => {
    expect(formatDate('2026-10-09 23:45:00')).toBe('Oct 9, 2026');
  });

  it.each(['', 'not-a-date', '2026-02-30'])('returns invalid input unchanged: %j', (value) => {
    expect(formatDate(value)).toBe(value);
  });
});
