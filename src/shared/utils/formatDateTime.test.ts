import { describe, expect, it } from 'vitest';
import { formatDateTime } from './formatDateTime';

describe('formatDateTime', () => {
  it('formats the date with an abbreviated month and 24-hour time', () => {
    expect(formatDateTime('2026-04-04T16:44:00')).toBe('4 Apr 2026 at 16:44');
  });

  it('keeps midnight in 24-hour format', () => {
    expect(formatDateTime('2026-04-04T00:05:00')).toBe('4 Apr 2026 at 00:05');
  });
});
