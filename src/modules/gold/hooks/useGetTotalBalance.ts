import { useQuery } from '@tanstack/react-query';
import { getTotalBalance } from '../api/getTotalBalance.ts';
import type { DateBalanceResponse } from '../types/responses/dateBalanceResponse.ts';

export function useGetTotalBalance() {
  return useQuery<DateBalanceResponse>({
    queryKey: ['getTotalBalance'],
    queryFn: () => getTotalBalance(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
