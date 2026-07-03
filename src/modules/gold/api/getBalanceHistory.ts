import { aurumBalanceTrackerApi } from './client.ts';
import type { HistoricalBalanceResponse } from '../types/responses/historicalBalanceResponse.ts';
import type { DateRange } from '@/shared/types/date-range.ts';

export const getBalanceHistory = async (dateRange: DateRange): Promise<HistoricalBalanceResponse> => {
  const response = await aurumBalanceTrackerApi.get<HistoricalBalanceResponse>('/v1/balances/history', {
    params: { dateRange },
  });

  return response.data;
};
