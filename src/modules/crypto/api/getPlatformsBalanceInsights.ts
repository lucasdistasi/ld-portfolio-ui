import { ApiError } from '@/shared/errors/ApiError.ts';
import type { PlatformsBalanceInsightsResponse } from '../types/responses/platformsBalanceInsightsResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getPlatformsBalanceInsights = async (): Promise<PlatformsBalanceInsightsResponse> => {
  const response = await cryptoBalanceTrackerApi.get<PlatformsBalanceInsightsResponse>('/v1/insights/platforms');

  if (response.status === 204 || !response.data) {
    return { platforms: [] };
  }

  if (!Array.isArray(response.data.platforms)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
