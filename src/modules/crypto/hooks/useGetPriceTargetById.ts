import { useQuery } from '@tanstack/react-query';
import { getPriceTargetById } from '../api/getPriceTargetById.ts';
import type { CryptoPriceTargetResponse } from '../types/responses/cryptoPriceTargetResponse.ts';

export function useGetPriceTargetById(priceTargetId: string, enabled = true) {
  return useQuery<CryptoPriceTargetResponse>({
    queryKey: ['getPriceTargetById', priceTargetId],
    queryFn: () => getPriceTargetById(priceTargetId),
    enabled: enabled && priceTargetId.length > 0,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
