import { cedearsBalanceTrackerApi } from './client.ts';
import type { CedearDetailsResponse } from '../types/responses/cedearDetailsResponse.ts';

export const getCedearDetails = async (ticker: string): Promise<CedearDetailsResponse> => {
  const response = await cedearsBalanceTrackerApi.get<CedearDetailsResponse>(`/cedears/${encodeURIComponent(ticker)}`);
  return response.data;
};
