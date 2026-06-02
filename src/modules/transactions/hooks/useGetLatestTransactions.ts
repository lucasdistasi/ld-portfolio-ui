import { useQuery } from '@tanstack/react-query';
import type { LatestTransactionsResponse } from '@/modules/transactions/types/responses/latestTransactionsResponse.ts';
import { getLatestTransactions } from '@/modules/transactions/api/getLatestTransactions.ts';

export function useGetLatestTransactions() {
  return useQuery<LatestTransactionsResponse[]>({
    queryKey: ['getLatestTransactions'],
    queryFn: () => getLatestTransactions(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
