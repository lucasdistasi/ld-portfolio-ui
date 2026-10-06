import { portfolioBalanceTrackerApi } from './client.ts';
import type { TotalBalancesResponse } from '../types/responses/totalBalancesSummaryResponse.ts';

export const getTotalBalancesSummary = async (): Promise<TotalBalancesResponse> => {
  const response = await portfolioBalanceTrackerApi.get<TotalBalancesResponse>('/v1/portfolio/total-balances');
  return response.data;
};
