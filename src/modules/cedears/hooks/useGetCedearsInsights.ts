import { useQuery } from '@tanstack/react-query';
import type { CedearsInsightsResponse } from '../types/responses/cedearsInsightsResponse.ts';
import { getCedearsInsights } from '../api/getCedearsInsights.ts';

export function useGetCedearsInsights() {
  return useQuery<CedearsInsightsResponse[]>({
    queryKey: ['getCedearsInsights'],
    queryFn: getCedearsInsights,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
