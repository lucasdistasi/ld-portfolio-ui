import { portfolioBalanceTrackerApi } from './client.ts';
import type { DatesBalanceResponse } from '../types/responses/datesBalanceResponse.ts';
import { DATE_RANGE, type DateRange } from '@/shared/types/date-range.ts';

const MOCK_BY_RANGE: Record<DateRange, DatesBalanceResponse['data']> = {
  [DATE_RANGE.LAST_DAY]: {
    balances: [
      { date: '2026-05-27', balance: '38400.00' },
      { date: '2026-05-27', balance: '44200.00' },
      { date: '2026-05-27', balance: '39800.00' },
      { date: '2026-05-27', balance: '47500.00' },
      { date: '2026-05-27', balance: '35100.00' },
      { date: '2026-05-27', balance: '51200.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: 3950.0,
    percentChange: 10.28,
  },
  [DATE_RANGE.THREE_DAYS]: {
    balances: [
      { date: '2026-05-25', balance: '52000.00' },
      { date: '2026-05-25', balance: '34500.00' },
      { date: '2026-05-26', balance: '61200.00' },
      { date: '2026-05-26', balance: '29800.00' },
      { date: '2026-05-27', balance: '55400.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: -9650.0,
    percentChange: -18.56,
  },
  [DATE_RANGE.ONE_WEEK]: {
    balances: [
      { date: '2026-05-21', balance: '49300.00' },
      { date: '2026-05-22', balance: '68100.00' },
      { date: '2026-05-23', balance: '74500.00' },
      { date: '2026-05-24', balance: '52800.00' },
      { date: '2026-05-25', balance: '61400.00' },
      { date: '2026-05-26', balance: '45900.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: -6950.0,
    percentChange: -14.1,
  },
  [DATE_RANGE.ONE_MONTH]: {
    balances: [
      { date: '2026-04-29', balance: '33000.00' },
      { date: '2026-05-03', balance: '48500.00' },
      { date: '2026-05-07', balance: '29800.00' },
      { date: '2026-05-11', balance: '61200.00' },
      { date: '2026-05-15', balance: '38700.00' },
      { date: '2026-05-19', balance: '41200.00' },
      { date: '2026-05-23', balance: '74500.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: 9350.0,
    percentChange: 28.33,
  },
  [DATE_RANGE.THREE_MONTHS]: {
    balances: [
      { date: '2026-03-01', balance: '28000.00' },
      { date: '2026-03-15', balance: '44000.00' },
      { date: '2026-04-01', balance: '32000.00' },
      { date: '2026-04-15', balance: '51000.00' },
      { date: '2026-05-01', balance: '38000.00' },
      { date: '2026-05-10', balance: '62000.00' },
      { date: '2026-05-20', balance: '56700.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: 14350.0,
    percentChange: 51.25,
  },
  [DATE_RANGE.SIX_MONTHS]: {
    balances: [
      { date: '2025-12-01', balance: '21000.00' },
      { date: '2026-01-01', balance: '35000.00' },
      { date: '2026-02-01', balance: '28000.00' },
      { date: '2026-03-01', balance: '48000.00' },
      { date: '2026-04-01', balance: '39000.00' },
      { date: '2026-05-01', balance: '61000.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: 21350.0,
    percentChange: 101.67,
  },
  [DATE_RANGE.ONE_YEAR]: {
    balances: [
      { date: '2025-05-01', balance: '15000.00' },
      { date: '2025-07-01', balance: '22000.00' },
      { date: '2025-09-01', balance: '31000.00' },
      { date: '2025-11-01', balance: '42000.00' },
      { date: '2026-01-01', balance: '38000.00' },
      { date: '2026-03-01', balance: '56000.00' },
      { date: '2026-05-01', balance: '63000.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: 27350.0,
    percentChange: 182.33,
  },
  [DATE_RANGE.ALL]: {
    balances: [
      { date: '2021-01-01', balance: '5000.00' },
      { date: '2021-07-01', balance: '18000.00' },
      { date: '2022-01-01', balance: '22000.00' },
      { date: '2022-07-01', balance: '9000.00' },
      { date: '2023-01-01', balance: '19000.00' },
      { date: '2023-07-01', balance: '31000.00' },
      { date: '2024-01-01', balance: '38000.00' },
      { date: '2024-07-01', balance: '57000.00' },
      { date: '2025-01-01', balance: '48000.00' },
      { date: '2025-07-01', balance: '67000.00' },
      { date: '2026-01-01', balance: '48000.00' },
      { date: '2026-05-27', balance: '42350.00' },
    ],
    absoluteChange: 37350.0,
    percentChange: 747.0,
  },
};

export const getDatesBalance = async (
  dateRange: DateRange,
  mocked: boolean = true,
): Promise<DatesBalanceResponse> => {
  if (mocked) {
    return {
      cachedAt: new Date().toISOString(),
      data: MOCK_BY_RANGE[dateRange],
    };
  } else {
    const response = await portfolioBalanceTrackerApi.get<DatesBalanceResponse>(
      `/balances/history?dateRange=${dateRange}`,
    );
    return response.data;
  }
};
