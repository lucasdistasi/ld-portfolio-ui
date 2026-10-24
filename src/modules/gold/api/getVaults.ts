import { aurumBalanceTrackerApi } from './client.ts';
import type { VaultResponse } from '../types/responses/vaultResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export const getVaults = async (): Promise<VaultResponse[]> => {
  const response = await aurumBalanceTrackerApi.get<VaultResponse[]>('/v1/vaults');

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
