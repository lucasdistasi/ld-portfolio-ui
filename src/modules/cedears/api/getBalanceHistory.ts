import { cedearsBalanceTrackerApi } from './client.ts';
import type { HistoricalBalanceResponse } from '../types/responses/historicalBalanceResponse.ts';
import type { DateRange } from '@/shared/types/date-range.ts';

export const getBalanceHistory = async (dateRange: DateRange): Promise<HistoricalBalanceResponse | null> => {
  const response = await cedearsBalanceTrackerApi.get<HistoricalBalanceResponse>('/v1/insights/balances/history', {
    params: { dateRange },
  });

  if (response.status === 204 || !response.data) {
    return null;
  }

  return response.data;
};
