import { transactionServiceApi } from '@/modules/transactions/api/client';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';
import { ApiError } from '@/shared/errors/ApiError';

export const getGoldTransactionsByItemId = async (itemId: string): Promise<GoldTransactionResponse[]> => {
  const response = await transactionServiceApi.get<GoldTransactionResponse[]>(`/v1/gold-transactions/item/${itemId}`);

  if (response.status === 204 || !response.data) {
    return [];
  }

  if (!Array.isArray(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
