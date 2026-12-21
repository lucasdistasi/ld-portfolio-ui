import { useQuery } from '@tanstack/react-query';
import { getCryptoChanges } from '@/modules/crypto/api/getCryptoChanges.ts';
import type { CryptoChangesResponse } from '@/modules/crypto/types/responses/cryptoChangesResponse.ts';

export function useGetCryptoChanges() {
  return useQuery<CryptoChangesResponse>({
    queryKey: ['getCryptoChanges'],
    queryFn: getCryptoChanges,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
