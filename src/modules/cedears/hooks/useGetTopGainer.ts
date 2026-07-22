import { useQuery } from '@tanstack/react-query';
import { getTopGainer } from '../api/getTopGainer.ts';
import type { CedearTopGainerResponse } from '../types/responses/gainerResponse.ts';

export function useGetTopGainer() {
  return useQuery<CedearTopGainerResponse | null>({
    queryKey: ['getTopGainer'],
    queryFn: () => getTopGainer(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
