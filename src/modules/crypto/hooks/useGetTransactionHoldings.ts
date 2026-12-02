import { useQuery } from '@tanstack/react-query';
import { getTransactionHoldings } from '../api/getTransactionHoldings.ts';

export function useGetTransactionHoldings(platformId: string, enabled: boolean) {
  return useQuery({
    queryKey: ['getTransactionHoldings', platformId],
    queryFn: () => getTransactionHoldings(platformId),
    enabled: enabled && platformId !== '',
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
