import type { LatestTransactionsResponse } from '@/modules/transactions/types/responses/latestTransactionsResponse.ts';
import { transactionServiceApi } from '@/modules/transactions/api/client.ts';

export const getLatestTransactions = async (): Promise<LatestTransactionsResponse[]> => {
  const response = await transactionServiceApi.get<LatestTransactionsResponse[]>('/v1/latest-transactions');

  if (response.status === 204 || !response.data) {
    return [];
  }

  return response.data;
};
