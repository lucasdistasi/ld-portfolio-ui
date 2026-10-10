import { describe, expect, it } from 'vitest';
import { getRangeFilterErrors } from '@/shared/utils/getRangeFilterErrors';

describe('getRangeFilterErrors', () => {
  it('returns no errors when both ranges are empty', () => {
    expect(getRangeFilterErrors('', '', '', '', 'price')).toEqual({});
  });

  it.each([
    ['minimum only', '10', '', '', ''],
    ['maximum only', '', '10', '', ''],
    ['date start only', '', '', '2026-01-01', ''],
    ['date end only', '', '', '', '2026-01-31'],
  ])('allows an incomplete range: %s', (_description, min, max, fromDate, toDate) => {
    expect(getRangeFilterErrors(min, max, fromDate, toDate, 'price')).toEqual({});
  });

  it.each([
    ['price', 'Min price must be less than or equal to max price'],
    ['quantity', 'Min quantity must be less than or equal to max quantity'],
  ])('allows equal bounds and uses the %s label', (label, expectedMessage) => {
    expect(getRangeFilterErrors('10', '10', '', '', label)).toEqual({});
    expect(getRangeFilterErrors('11', '10', '', '', label)).toEqual({ value: expectedMessage });
  });

  it('allows equal date bounds', () => {
    expect(getRangeFilterErrors('', '', '2026-01-15', '2026-01-15', 'price')).toEqual({});
  });

  it('rejects a date range whose start is after its end', () => {
    expect(getRangeFilterErrors('', '', '2026-02-01', '2026-01-31', 'price')).toEqual({
      date: 'From date must be on or before to date',
    });
  });

  it('reports value and date errors independently when both ranges are reversed', () => {
    expect(getRangeFilterErrors('20', '10', '2026-02-01', '2026-01-31', 'quantity')).toEqual({
      value: 'Min quantity must be less than or equal to max quantity',
      date: 'From date must be on or before to date',
    });
  });
});
