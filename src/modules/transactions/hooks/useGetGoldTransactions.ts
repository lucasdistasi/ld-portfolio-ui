import { useQuery } from '@tanstack/react-query';
import { getGoldTransactions, type GetGoldTransactionsParams } from '@/modules/transactions/api/getGoldTransactions.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { GoldTransactionResponse } from '@/modules/transactions/types/responses/goldTransactionResponse.ts';

export function useGetGoldTransactions(params: GetGoldTransactionsParams) {
  return useQuery<PageResponse<GoldTransactionResponse>>({
    queryKey: [
      'getGoldTransactions',
      params.page,
      params.size,
      params.sortBy,
      params.sortOrder,
      params.currency,
      params.minPrice,
      params.maxPrice,
      params.fromDate,
      params.toDate,
      params.transactionCurrency,
    ],
    queryFn: () => getGoldTransactions(params),
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });
}
