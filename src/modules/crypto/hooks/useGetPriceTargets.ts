import { useQuery } from '@tanstack/react-query';
import { getPriceTargets, type GetPriceTargetsParams } from '../api/getPriceTargets.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CryptoPriceTargetResponse } from '../types/responses/cryptoPriceTargetResponse.ts';

export function useGetPriceTargets(params: GetPriceTargetsParams) {
  return useQuery<PageResponse<CryptoPriceTargetResponse>>({
    queryKey: ['getPriceTargets', params],
    queryFn: () => getPriceTargets(params),
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });
}
