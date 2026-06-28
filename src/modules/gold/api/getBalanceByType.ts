import { aurumBalanceTrackerApi } from './client.ts';
import type { BalanceByTypeResponse } from '../types/responses/balanceByTypeResponse.ts';

export const getBalanceByType = async (): Promise<BalanceByTypeResponse | null> => {
  const response = await aurumBalanceTrackerApi.get<BalanceByTypeResponse>('/v1/insights/balance-by-type', {
    validateStatus: (status) => status === 200 || status === 204,
  });

  if (response.status === 204) {
    return null;
  }

  return response.data;
};
