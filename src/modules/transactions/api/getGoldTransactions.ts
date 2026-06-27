import { transactionServiceApi } from '@/modules/transactions/api/client.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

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

  if (response.status === 204 || !response.data) {
    return { page: 0, totalPages: 0, hasNextPage: false, content: [] };
  }

  if (
    typeof response.data.page !== 'number' ||
    typeof response.data.totalPages !== 'number' ||
    !Array.isArray(response.data.content)
  ) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
