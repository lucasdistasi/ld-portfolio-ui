import { transactionServiceApi } from '@/modules/transactions/api/client';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse';

export const getGoldTransactionsByItemId = async (itemId: string): Promise<GoldTransactionResponse[]> => {
  const response = await transactionServiceApi.get<GoldTransactionResponse[]>(`/v1/gold-transactions/item/${itemId}`);

  return response.data ?? [];
};
