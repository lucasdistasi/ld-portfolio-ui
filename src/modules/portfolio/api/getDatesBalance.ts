import { portfolioBalanceTrackerApi } from './client.ts';
import type { DatesBalanceResponse } from '../types/responses/datesBalanceResponse.ts';
import type { DateRange } from '@/shared/types/date-range.ts';

export const getDatesBalance = async (dateRange: DateRange): Promise<DatesBalanceResponse> => {
  const response = await portfolioBalanceTrackerApi.get<DatesBalanceResponse>('/v1/portfolio/balances/history', {
    params: { dateRange },
  });

  return response.data;
};
