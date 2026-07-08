export type PageEntry = { type: 'page'; number: number } | { type: 'ellipsis'; position: 'start' | 'end' };

const MAX_VISIBLE_PAGES = 7;
const WINDOW_SIZE = 5;
const HALF_WINDOW = Math.floor(WINDOW_SIZE / 2);

function fitsInSingleWindow(total: number): boolean {
  return total <= MAX_VISIBLE_PAGES;
}

function buildFullRange(total: number): PageEntry[] {
  return Array.from({ length: total }, (_, i) => ({ type: 'page' as const, number: i }));
}

type Window = { start: number; end: number };

function computeWindow(current: number, total: number): Window {
  let start = Math.max(0, current - HALF_WINDOW);
  const end = Math.min(total - 1, start + WINDOW_SIZE - 1);

  if (end - start < WINDOW_SIZE - 1) {
    start = Math.max(0, end - WINDOW_SIZE + 1);
  }

  return { start, end };
}

function needsLeadingEllipsis(start: number): boolean {
  return start > 1;
}

function needsLeadingPage(start: number): boolean {
  return start > 0;
}

function needsTrailingEllipsis(end: number, total: number): boolean {
  return end < total - 2;
}

function needsTrailingPage(end: number, total: number): boolean {
  return end < total - 1;
}

export function getPageNumbers(current: number, total: number): PageEntry[] {
  if (fitsInSingleWindow(total)) {
    return buildFullRange(total);
  }

  const { start, end } = computeWindow(current, total);
  const pages: PageEntry[] = [];

  if (needsLeadingPage(start)) {
    pages.push({ type: 'page', number: 0 });
    if (needsLeadingEllipsis(start)) {
      pages.push({ type: 'ellipsis', position: 'start' });
    }
  }

  for (let i = start; i <= end; i++) {
    pages.push({ type: 'page', number: i });
  }

  if (needsTrailingPage(end, total)) {
    if (needsTrailingEllipsis(end, total)) {
      pages.push({ type: 'ellipsis', position: 'end' });
    }
    pages.push({ type: 'page', number: total - 1 });
  }

  return pages;
}
