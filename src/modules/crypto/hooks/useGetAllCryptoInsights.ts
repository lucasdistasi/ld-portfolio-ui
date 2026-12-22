import { useQuery } from '@tanstack/react-query';
import { getAllCryptoInsights } from '../api/getAllCryptoInsights.ts';
import type { AllCryptoInsightsResponse } from '../types/responses/allCryptoInsightsResponse.ts';

export function useGetAllCryptoInsights() {
  return useQuery<AllCryptoInsightsResponse>({
    queryKey: ['getAllCryptoInsights'],
    queryFn: getAllCryptoInsights,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
