import { useQuery } from '@tanstack/react-query';
import { getFearAndGreedIndexes } from '@/modules/portfolio/api/getFearAndGreedIndexes.ts';
import type { FearAndGreedIndexResponse } from '@/modules/portfolio/types/responses/fearAndGreedIndexResponse.ts';

export function useGetFearAndGreedIndexes() {
  return useQuery<FearAndGreedIndexResponse>({
    queryKey: ['getFearAndGreedIndexes'],
    queryFn: () => getFearAndGreedIndexes(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
