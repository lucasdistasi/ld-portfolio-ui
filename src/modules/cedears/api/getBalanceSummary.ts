import { cedearsBalanceTrackerApi } from './client.ts';
import type { BalanceSummaryResponse } from '../types/responses/balanceSummaryResponse.ts';

export const getBalanceSummary = async (): Promise<BalanceSummaryResponse> => {
  const response = await cedearsBalanceTrackerApi.get<BalanceSummaryResponse>('/v1/insights/balance');
  return response.data;
};
