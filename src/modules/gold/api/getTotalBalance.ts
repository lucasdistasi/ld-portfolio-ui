import { aurumBalanceTrackerApi } from './client.ts';
import type { DateBalanceResponse } from '../types/responses/dateBalanceResponse.ts';

export const getTotalBalance = async (): Promise<DateBalanceResponse> => {
  const response = await aurumBalanceTrackerApi.get<DateBalanceResponse>('/v1/total-balance');
  return response.data;
};
