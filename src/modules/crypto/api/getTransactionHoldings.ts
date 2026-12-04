import { ApiError } from '@/shared/errors/ApiError.ts';
import type { TransactionHoldingsResponse } from '../types/responses/transactionHoldingsResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const getTransactionHoldings = async (platformId: string): Promise<TransactionHoldingsResponse> => {
  const response = await cryptoBalanceTrackerApi.get<TransactionHoldingsResponse>('/v1/cryptos/transaction-holdings', {
    params: { platformId },
  });

  if (
    !response.data ||
    !Array.isArray(response.data.sellableHoldings) ||
    !Array.isArray(response.data.stablecoinHoldings)
  ) {
    throw new ApiError('Unexpected transaction holdings response format');
  }

  return response.data;
};
