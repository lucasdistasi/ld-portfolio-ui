import { useQuery } from '@tanstack/react-query';
import { getCryptoCatalog } from '../api/getCryptoCatalog.ts';
import type { CryptoCatalogResponse } from '../types/responses/cryptoCatalogResponse.ts';

export function useGetCryptoCatalog(enabled = true) {
  return useQuery<CryptoCatalogResponse>({
    queryKey: ['getCryptoCatalog', { includeTracked: true }],
    queryFn: () => getCryptoCatalog(true),
    enabled,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
