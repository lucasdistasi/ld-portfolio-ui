import { useQuery } from '@tanstack/react-query';
import { getBalanceByType } from '../api/getBalanceByType.ts';
import type { BalanceByTypeResponse } from '../types/responses/balanceByTypeResponse.ts';

export function useGetBalanceByType() {
  return useQuery<BalanceByTypeResponse | null>({
    queryKey: ['getBalanceByType'],
    queryFn: () => getBalanceByType(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
