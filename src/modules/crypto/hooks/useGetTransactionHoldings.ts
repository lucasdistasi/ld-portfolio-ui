import { useQuery } from '@tanstack/react-query';
import { getTransactionHoldings } from '../api/getTransactionHoldings.ts';

export function useGetTransactionHoldings(platformId: string) {
  return useQuery({
    queryKey: ['getTransactionHoldings', platformId],
    queryFn: () => getTransactionHoldings(platformId),
    enabled: platformId !== '',
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
