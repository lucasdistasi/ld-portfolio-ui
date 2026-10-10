import { describe, expect, it } from 'vitest';
import { getPageNumbers, type PageEntry } from '@/shared/utils/getPageNumbers';

const pages = (...numbers: number[]): PageEntry[] => numbers.map((number) => ({ type: 'page', number }));
const ellipsis = (position: 'start' | 'end'): PageEntry => ({ type: 'ellipsis', position });

describe('getPageNumbers', () => {
  it('returns no entries when there are no pages', () => {
    expect(getPageNumbers(0, 0)).toEqual([]);
  });

  it('returns every page when the total fits in the visible window', () => {
    expect(getPageNumbers(3, 1)).toEqual(pages(0));
    expect(getPageNumbers(3, 7)).toEqual(pages(0, 1, 2, 3, 4, 5, 6));
  });

  it('shows the first five pages and a trailing ellipsis near the start', () => {
    expect(getPageNumbers(0, 10)).toEqual([...pages(0, 1, 2, 3, 4), ellipsis('end'), ...pages(9)]);
  });

  it('does not show a leading ellipsis when the current window follows the first page', () => {
    expect(getPageNumbers(3, 10)).toEqual([...pages(0, 1, 2, 3, 4, 5), ellipsis('end'), ...pages(9)]);
  });

  it('shows ellipses on both sides of a middle window', () => {
    expect(getPageNumbers(10, 20)).toEqual([
      ...pages(0),
      ellipsis('start'),
      ...pages(8, 9, 10, 11, 12),
      ellipsis('end'),
      ...pages(19),
    ]);
  });

  it('shows a leading ellipsis and the last five pages near the end', () => {
    expect(getPageNumbers(9, 10)).toEqual([...pages(0), ellipsis('start'), ...pages(5, 6, 7, 8, 9)]);
  });

  it('includes both endpoint pages when the total is one above the full-window limit', () => {
    expect(getPageNumbers(3, 8)).toEqual([...pages(0), ...pages(1, 2, 3, 4, 5), ellipsis('end'), ...pages(7)]);
  });

  it('omits the trailing ellipsis when only the last page follows the window', () => {
    expect(getPageNumbers(6, 10)).toEqual([...pages(0), ellipsis('start'), ...pages(4, 5, 6, 7, 8, 9)]);
  });
});
