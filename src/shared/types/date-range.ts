export const DATE_RANGE = {
  LAST_DAY: 'LAST_DAY',
  THREE_DAYS: 'THREE_DAYS',
  ONE_WEEK: 'ONE_WEEK',
  ONE_MONTH: 'ONE_MONTH',
  THREE_MONTHS: 'THREE_MONTHS',
  SIX_MONTHS: 'SIX_MONTHS',
  ONE_YEAR: 'ONE_YEAR',
  ALL: 'ALL',
} as const;

export type DateRange = (typeof DATE_RANGE)[keyof typeof DATE_RANGE];

export type RangeKey = '1D' | '3D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

export const RANGE_TO_DATE_RANGE: Record<RangeKey, DateRange> = {
  '1D': DATE_RANGE.LAST_DAY,
  '3D': DATE_RANGE.THREE_DAYS,
  '1W': DATE_RANGE.ONE_WEEK,
  '1M': DATE_RANGE.ONE_MONTH,
  '3M': DATE_RANGE.THREE_MONTHS,
  '6M': DATE_RANGE.SIX_MONTHS,
  '1Y': DATE_RANGE.ONE_YEAR,
  ALL: DATE_RANGE.ALL,
};

export const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'Balance — Last 24 Hours',
  '3D': 'Balance — Last 3 Days',
  '1W': 'Balance — Last Week',
  '1M': 'Balance — Last Month',
  '3M': 'Balance — Last 3 Months',
  '6M': 'Balance — Last 6 Months',
  '1Y': 'Balance — Last Year',
  ALL: 'Balance — All Time',
};

// prettier-ignore
export const RANGES: RangeKey[] = [
  '1D',
  '3D',
  '1W',
  '1M',
  '3M',
  '6M',
  '1Y',
  'ALL',
];
