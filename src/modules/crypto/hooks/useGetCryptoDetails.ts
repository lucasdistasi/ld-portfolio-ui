import { useQuery } from '@tanstack/react-query';
import { getCryptoDetails } from '../api/getCryptoDetails.ts';
import type { CryptoDetailsResponse } from '../types/responses/cryptoDetailsResponse.ts';

export function useGetCryptoDetails(coingeckoCryptoId: string) {
  return useQuery<CryptoDetailsResponse>({
    queryKey: ['getCryptoDetails', coingeckoCryptoId],
    queryFn: () => getCryptoDetails(coingeckoCryptoId),
    enabled: coingeckoCryptoId.length > 0,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
