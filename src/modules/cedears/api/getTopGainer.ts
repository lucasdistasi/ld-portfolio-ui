import { cedearsBalanceTrackerApi } from './client.ts';
import type { CedearTopGainerResponse } from '../types/responses/gainerResponse.ts';

export const getTopGainer = async (): Promise<CedearTopGainerResponse | null> => {
  const response = await cedearsBalanceTrackerApi.get<CedearTopGainerResponse>('/v1/insights/gainer');

  if (response.status === 204 || !response.data) {
    return null;
  }

  return response.data;
};
