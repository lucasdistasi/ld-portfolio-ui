import { ApiError } from '@/shared/errors/ApiError.ts';
import type { CryptoInsightsSummaryResponse } from '../types/responses/cryptoInsightsSummaryResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getCryptoInsightsSummary = async (): Promise<CryptoInsightsSummaryResponse> => {
  // TODO(backend): Populate the BTC-denominated total and 24h change fields in the insights summary.
  const response = await cryptoBalanceTrackerApi.get<CryptoInsightsSummaryResponse>('/v1/insights');

  if (!response.data || !response.data.balances || !response.data.change24h || !response.data.topPerformers24h) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
