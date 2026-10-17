import { ApiError } from '@/shared/errors/ApiError.ts';
import type { PlatformResponse } from '../types/responses/platformResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getPlatforms = async (): Promise<PlatformResponse[]> => {
  const response = await cryptoBalanceTrackerApi.get<PlatformResponse[]>('/v1/platforms');

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
