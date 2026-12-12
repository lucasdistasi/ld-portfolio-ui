import { useQuery } from '@tanstack/react-query';
import { getCryptoInsightsSummary } from '../api/getCryptoInsightsSummary.ts';
import type { CryptoInsightsSummaryResponse } from '../types/responses/cryptoInsightsSummaryResponse.ts';

export function useGetCryptoInsightsSummary() {
  return useQuery<CryptoInsightsSummaryResponse>({
    queryKey: ['getCryptoInsightsSummary'],
    queryFn: getCryptoInsightsSummary,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
