import { useQuery } from '@tanstack/react-query';
import { getTotalBalance } from '../api/getTotalBalance.ts';
import type { TotalBalanceResponse } from '../types/responses/totalBalanceResponse.ts';

export function useGetTotalBalance() {
  return useQuery<TotalBalanceResponse>({
    queryKey: ['getTotalBalance'],
    queryFn: () => getTotalBalance(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
