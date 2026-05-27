export const DateRange = {
  LAST_DAY: 'LAST_DAY',
  THREE_DAYS: 'THREE_DAYS',
  ONE_WEEK: 'ONE_WEEK',
  ONE_MONTH: 'ONE_MONTH',
  THREE_MONTHS: 'THREE_MONTHS',
  SIX_MONTHS: 'SIX_MONTHS',
  ONE_YEAR: 'ONE_YEAR',
  ALL: 'ALL',
} as const;

export type DateRange = (typeof DateRange)[keyof typeof DateRange];
