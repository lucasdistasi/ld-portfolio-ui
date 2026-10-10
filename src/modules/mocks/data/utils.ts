const DAYS_BY_RANGE: Record<string, number> = {
  LAST_DAY: 1,
  THREE_DAYS: 3,
  ONE_WEEK: 7,
  ONE_MONTH: 30,
  THREE_MONTHS: 90,
  SIX_MONTHS: 180,
  ONE_YEAR: 365,
  ALL: 1095,
};

export function getHistoryDates(dateRange: string | null): string[] {
  const days = DAYS_BY_RANGE[dateRange ?? ''] ?? 7;
  const count = Math.min(Math.max(days + 1, 2), 31);
  const end = new Date('2026-10-09T12:00:00.000Z');

  return Array.from({ length: count }, (_, index) => {
    const elapsedDays = Math.round((days * (count - index - 1)) / (count - 1));
    const date = new Date(end);
    date.setUTCDate(end.getUTCDate() - elapsedDays);
    return date.toISOString().slice(0, 10);
  });
}

export function getBalanceAtPoint(
  currentBalance: number,
  index: number,
  count: number,
  dateRange: string | null,
): number {
  if (count <= 1 || index === count - 1) return currentBalance;

  const progress = index / (count - 1);
  const longRangeProfiles: Record<string, { cycles: number; amplitude: number }> = {
    SIX_MONTHS: { cycles: 3, amplitude: 0.045 },
    ONE_YEAR: { cycles: 4, amplitude: 0.06 },
    ALL: { cycles: 6, amplitude: 0.075 },
  };
  const profile = dateRange ? longRangeProfiles[dateRange] : undefined;

  if (profile) {
    const mainWave = Math.sin(progress * Math.PI * 2 * profile.cycles);
    const secondaryWave = Math.sin(progress * Math.PI * 4 * profile.cycles + 0.5) * Math.sin(progress * Math.PI);
    const variation = (mainWave * 0.75 + secondaryWave * 0.25) * profile.amplitude;
    return currentBalance * (0.84 + progress * 0.16 + variation);
  }

  const gentleVariation = Math.sin(index * 1.7) * 0.006;
  return currentBalance * (0.84 + progress * 0.16 + gentleVariation);
}

export function createPageResponse<T>(items: T[], url: URL, defaultSize = 10) {
  const page = Math.max(0, Number(url.searchParams.get('page') ?? 0) || 0);
  const size = Math.max(1, Number(url.searchParams.get('size') ?? defaultSize) || defaultSize);
  const totalPages = Math.ceil(items.length / size);
  const content = items.slice(page * size, (page + 1) * size);

  return {
    page,
    totalPages,
    totalElements: items.length,
    currentPageSize: content.length,
    hasNextPage: page + 1 < totalPages,
    hasPreviousPage: page > 0,
    content,
  };
}
