import { useQuery } from '@tanstack/react-query';
import { getCryptoDistribution } from '../api/getCryptoDistribution.ts';
import type { CryptoDistributionResponse } from '../types/responses/cryptoDistributionResponse.ts';

export function useGetCryptoDistribution() {
  return useQuery<CryptoDistributionResponse>({
    queryKey: ['getCryptoDistribution'],
    queryFn: getCryptoDistribution,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
