import { describe, expect, it } from 'vitest';
import { createPageResponse, getBalanceAtPoint, getHistoryDates } from '@/modules/mocks/data/utils';

describe('getHistoryDates', () => {
  it.each([
    ['LAST_DAY', 2],
    ['THREE_DAYS', 4],
    ['ONE_WEEK', 8],
    ['ONE_MONTH', 31],
    ['THREE_MONTHS', 31],
    ['SIX_MONTHS', 31],
    ['ONE_YEAR', 31],
    ['ALL', 31],
  ])('returns ascending, unique dates for the %s range', (range, expectedCount) => {
    const dates = getHistoryDates(range);
    const timestamps = dates.map((date) => Date.parse(`${date}T00:00:00.000Z`));

    expect(dates).toHaveLength(expectedCount);
    expect(dates.at(-1)).toBe('2026-10-09');
    expect(new Set(dates).size).toBe(expectedCount);
    expect(timestamps).toEqual([...timestamps].sort((first, second) => first - second));
  });

  it('defaults missing and unknown ranges to one week', () => {
    expect(getHistoryDates(null)).toEqual(getHistoryDates('ONE_WEEK'));
    expect(getHistoryDates('UNKNOWN')).toEqual(getHistoryDates('ONE_WEEK'));
  });
});

describe('getBalanceAtPoint', () => {
  it('returns the current balance when there is at most one point or at the final point', () => {
    expect(getBalanceAtPoint(125, 0, 0, 'ALL')).toBe(125);
    expect(getBalanceAtPoint(125, 0, 1, 'ALL')).toBe(125);
    expect(getBalanceAtPoint(125, 4, 5, 'ALL')).toBe(125);
  });

  it.each(['SIX_MONTHS', 'ONE_YEAR', 'ALL'])('generates a varying long-range balance curve for %s', (range) => {
    const balances = Array.from({ length: 5 }, (_, index) => getBalanceAtPoint(100, index, 5, range));

    expect(balances.at(-1)).toBe(100);
    expect(balances.every(Number.isFinite)).toBe(true);
    expect(new Set(balances).size).toBeGreaterThan(1);
  });

  it.each([null, 'ONE_WEEK'])('uses the gentle default variation for range %s', (range) => {
    const balances = Array.from({ length: 5 }, (_, index) => getBalanceAtPoint(100, index, 5, range));

    expect(balances.at(-1)).toBe(100);
    expect(balances.every(Number.isFinite)).toBe(true);
    expect(new Set(balances).size).toBeGreaterThan(1);
  });
});

describe('createPageResponse', () => {
  const items = ['first', 'second', 'third'];

  it('returns the first page and its pagination metadata', () => {
    expect(createPageResponse(items, new URL('https://example.test/?page=0&size=2'))).toEqual({
      page: 0,
      totalPages: 2,
      totalElements: 3,
      currentPageSize: 2,
      hasNextPage: true,
      hasPreviousPage: false,
      content: ['first', 'second'],
    });
  });

  it('returns a partial final page and updates navigation flags', () => {
    expect(createPageResponse(items, new URL('https://example.test/?page=1&size=2'))).toEqual({
      page: 1,
      totalPages: 2,
      totalElements: 3,
      currentPageSize: 1,
      hasNextPage: false,
      hasPreviousPage: true,
      content: ['third'],
    });
  });

  it('returns consistent metadata for an empty result set', () => {
    expect(createPageResponse([], new URL('https://example.test/?page=0&size=10'))).toEqual({
      page: 0,
      totalPages: 0,
      totalElements: 0,
      currentPageSize: 0,
      hasNextPage: false,
      hasPreviousPage: false,
      content: [],
    });
  });

  it('uses the configured default page size when the query omits it', () => {
    expect(createPageResponse(items, new URL('https://example.test/'), 2)).toMatchObject({
      page: 0,
      totalPages: 2,
      currentPageSize: 2,
      hasNextPage: true,
      content: ['first', 'second'],
    });
  });

  it('normalizes negative page numbers and non-positive page sizes', () => {
    expect(createPageResponse(items, new URL('https://example.test/?page=-2&size=0'))).toMatchObject({
      page: 0,
      totalPages: 1,
      currentPageSize: 3,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  });

  it('returns an empty content page when the requested page is past the end', () => {
    expect(createPageResponse(items, new URL('https://example.test/?page=3&size=2'))).toMatchObject({
      page: 3,
      totalPages: 2,
      currentPageSize: 0,
      hasNextPage: false,
      hasPreviousPage: true,
      content: [],
    });
  });
});
