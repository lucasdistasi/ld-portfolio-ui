import { useQuery } from '@tanstack/react-query';
import { getBalanceSummary } from '../api/getBalanceSummary.ts';
import type { BalanceSummaryResponse } from '../types/responses/balanceSummaryResponse.ts';

export function useGetBalanceSummary() {
  return useQuery<BalanceSummaryResponse>({
    queryKey: ['getBalanceSummary'],
    queryFn: () => getBalanceSummary(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
