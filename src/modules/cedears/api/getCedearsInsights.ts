import { cedearsBalanceTrackerApi } from './client.ts';
import type { CedearsInsightsResponse } from '../types/responses/cedearsInsightsResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export const getCedearsInsights = async (): Promise<CedearsInsightsResponse[]> => {
  const response = await cedearsBalanceTrackerApi.get<CedearsInsightsResponse[]>('/v1/insights/cedears');

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
