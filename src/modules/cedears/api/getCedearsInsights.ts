import { cedearsBalanceTrackerApi } from './client.ts';
import type { CedearsInsightsResponse } from '../types/responses/cedearsInsightsResponse.ts';
import type { CedearsCurrency } from '../types/responses/topCedearResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export const getCedearsInsights = async (currency: CedearsCurrency): Promise<CedearsInsightsResponse[]> => {
  const response = await cedearsBalanceTrackerApi.get<CedearsInsightsResponse[]>('/v1/insights/cedears', {
    params: { currency },
  });

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
