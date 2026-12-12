import { ApiError } from '@/shared/errors/ApiError.ts';
import type { CryptoDistributionResponse } from '../types/responses/cryptoDistributionResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getCryptoDistribution = async (): Promise<CryptoDistributionResponse> => {
  const response = await cryptoBalanceTrackerApi.get<CryptoDistributionResponse>('/v1/insights/cryptos/balances');
  const data = response.data;

  if (
    !data ||
    !data.balances ||
    !Array.isArray(data.cryptos) ||
    !Number.isInteger(data.topCryptosLimit) ||
    (data.others !== null && typeof data.others !== 'object')
  ) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
