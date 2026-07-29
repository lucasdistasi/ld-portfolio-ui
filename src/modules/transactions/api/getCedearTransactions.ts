import { transactionServiceApi } from '@/modules/transactions/api/client.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse.ts';
import { parsePageResponse } from '@/shared/utils/parsePageResponse.ts';

export type CedearSortBy = 'TICKER' | 'QUANTITY' | 'ARS_COST_BASIS' | 'USD_COST_BASIS' | 'BROKER' | 'DATE';

export interface GetCedearTransactionsParams {
  page?: number;
  size?: number;
  sortBy?: CedearSortBy;
  sortOrder?: 'ASC' | 'DESC';
  ticker?: string;
  transactionType?: 'BUY' | 'SELL';
  broker?: string;
  fromDate?: string;
  toDate?: string;
  splitAdjusted?: boolean;
  minQuantity?: number;
  maxQuantity?: number;
}

export const getCedearTransactions = async (
  params: GetCedearTransactionsParams = {},
): Promise<PageResponse<CedearTransactionResponse>> => {
  const response = await transactionServiceApi.get<PageResponse<CedearTransactionResponse>>('/v1/cedear-transactions', {
    params,
  });

  return parsePageResponse(response);
};
