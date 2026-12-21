import { ApiError } from '@/shared/errors/ApiError.ts';
import type { CryptoChangesResponse } from '@/modules/crypto/types/responses/cryptoChangesResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getCryptoChanges = async (): Promise<CryptoChangesResponse> => {
  const response = await cryptoBalanceTrackerApi.get<CryptoChangesResponse>('/v1/cryptos/change');

  if (response.status === 204) {
    return { cryptos: [] };
  }

  if (!response.data || !Array.isArray(response.data.cryptos)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
