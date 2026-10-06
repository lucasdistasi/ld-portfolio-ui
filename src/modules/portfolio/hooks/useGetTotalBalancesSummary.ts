import { useQuery } from '@tanstack/react-query';
import { getTotalBalancesSummary } from '../api/getTotalBalancesSummary.ts';
import type { TotalBalancesResponse } from '../types/responses/totalBalancesSummaryResponse.ts';

export function useGetTotalBalancesSummary() {
  return useQuery<TotalBalancesResponse, Error, TotalBalancesResponse['data']>({
    queryKey: ['getTotalBalancesSummary'],
    queryFn: () => getTotalBalancesSummary(),
    select: (response) => response.data,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
