import { ApiError } from '@/shared/errors/ApiError.ts';
import type { AssetAllocationResponse } from '../types/responses/assetAllocationResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getAssetAllocation = async (): Promise<AssetAllocationResponse> => {
  const response = await cryptoBalanceTrackerApi.get<AssetAllocationResponse>('/v1/insights/assets/allocation');
  const data = response.data;

  if (!data || !Array.isArray(data.assets)) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
