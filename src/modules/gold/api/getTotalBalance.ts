import { aurumBalanceTrackerApi } from './client.ts';
import type { TotalBalanceResponse } from '../types/responses/totalBalanceResponse.ts';

export const getTotalBalance = async (): Promise<TotalBalanceResponse> => {
  const response = await aurumBalanceTrackerApi.get<TotalBalanceResponse>('/v1/total-balance');
  return response.data;
};
