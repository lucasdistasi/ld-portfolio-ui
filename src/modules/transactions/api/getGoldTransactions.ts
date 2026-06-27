import { transactionServiceApi } from '@/modules/transactions/api/client.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse.ts';
import { parsePageResponse } from '@/shared/utils/parsePageResponse.ts';

export type GoldSortBy = 'DATE';

export interface GetGoldTransactionsParams {
  page?: number;
  size?: number;
  sortBy?: GoldSortBy;
  sortOrder?: 'ASC' | 'DESC';
  minTotalPrice?: number;
  maxTotalPrice?: number;
  fromDate?: string;
  toDate?: string;
}

export const getGoldTransactions = async (
  params: GetGoldTransactionsParams = {},
): Promise<PageResponse<GoldTransactionResponse>> => {
  const response = await transactionServiceApi.get<PageResponse<GoldTransactionResponse>>('/v1/gold-transactions', {
    params,
  });

  return parsePageResponse(response);
};
