import { useQuery } from '@tanstack/react-query';
import { getPlatformDistribution } from '../api/getPlatformDistribution.ts';
import type { PlatformDistributionResponse } from '../types/responses/platformDistributionResponse.ts';

export function useGetPlatformDistribution() {
  return useQuery<PlatformDistributionResponse>({
    queryKey: ['getPlatformDistribution'],
    queryFn: getPlatformDistribution,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
