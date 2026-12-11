import { useQuery } from '@tanstack/react-query';
import { getPlatformsBalanceInsights } from '../api/getPlatformsBalanceInsights.ts';
import type { PlatformsBalanceInsightsResponse } from '../types/responses/platformsBalanceInsightsResponse.ts';

export function useGetPlatformsBalanceInsights() {
  return useQuery<PlatformsBalanceInsightsResponse>({
    queryKey: ['getPlatformsBalanceInsights'],
    queryFn: getPlatformsBalanceInsights,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
