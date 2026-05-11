import { useQuery } from '@tanstack/react-query';
import type { DatesBalanceResponse } from '@/modules/portfolio/types/responses/datesBalanceResponse.ts';
import { getDatesBalance } from '../api/getDatesBalance.ts';

export function useGetDatesBalance() {
  return useQuery<DatesBalanceResponse>({
    queryKey: ['getDatesBalance'],
    queryFn: getDatesBalance,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
