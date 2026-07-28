import { useQuery } from '@tanstack/react-query';
import {
  getCedearTransactions,
  type GetCedearTransactionsParams,
} from '@/modules/transactions/api/getCedearTransactions.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CedearTransactionResponse } from '@/modules/transactions/types/responses/cedearTransactionResponse.ts';

export function useGetCedearTransactions(params: GetCedearTransactionsParams) {
  return useQuery<PageResponse<CedearTransactionResponse>>({
    queryKey: [
      'getCedearTransactions',
      params.page,
      params.size,
      params.sortBy,
      params.sortOrder,
      params.ticker,
      params.transactionType,
      params.broker,
      params.fromDate,
      params.toDate,
      params.splitAdjusted,
      params.minQuantity,
      params.maxQuantity,
    ],
    queryFn: () => getCedearTransactions(params),
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });
}
