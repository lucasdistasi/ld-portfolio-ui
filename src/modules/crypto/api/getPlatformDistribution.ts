import { ApiError } from '@/shared/errors/ApiError.ts';
import type { PlatformDistributionResponse } from '../types/responses/platformDistributionResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getPlatformDistribution = async (): Promise<PlatformDistributionResponse> => {
  const response = await cryptoBalanceTrackerApi.get<PlatformDistributionResponse>('/v1/insights/platforms/balances');
  const data = response.data;

  if (
    !data ||
    !data.balances ||
    !Array.isArray(data.platforms) ||
    !Number.isInteger(data.topPlatformsLimit) ||
    (data.others !== null && typeof data.others !== 'object')
  ) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
