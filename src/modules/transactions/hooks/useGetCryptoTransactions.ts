import { useQuery } from '@tanstack/react-query';
import {
  getCryptoTransactions,
  type GetCryptoTransactionsParams,
} from '@/modules/transactions/api/getCryptoTransactions.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CryptoTransactionResponse } from '@/modules/transactions/types/responses/cryptoTransactionResponse.ts';

export function useGetCryptoTransactions(params: GetCryptoTransactionsParams) {
  return useQuery<PageResponse<CryptoTransactionResponse>>({
    queryKey: ['getCryptoTransactions', params],
    queryFn: () => getCryptoTransactions(params),
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });
}
