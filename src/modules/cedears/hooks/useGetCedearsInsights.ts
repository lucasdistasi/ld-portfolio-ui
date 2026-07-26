import { useQuery, keepPreviousData } from '@tanstack/react-query';
import type { CedearsInsightsResponse } from '../types/responses/cedearsInsightsResponse.ts';
import type { CedearsCurrency } from '../types/responses/topCedearResponse.ts';
import { getCedearsInsights } from '../api/getCedearsInsights.ts';

export function useGetCedearsInsights(currency: CedearsCurrency) {
  return useQuery<CedearsInsightsResponse[]>({
    queryKey: ['getCedearsInsights', currency],
    queryFn: () => getCedearsInsights(currency),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
