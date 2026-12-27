import { useQuery } from '@tanstack/react-query';
import { getCryptoCatalog } from '../api/getCryptoCatalog.ts';
import type { CryptoCatalogResponse } from '../types/responses/cryptoCatalogResponse.ts';

interface UseGetCryptoCatalogOptions {
  enabled?: boolean;
  includeTracked?: boolean;
  platformId?: string;
  stablecoinsOnly?: boolean;
}

export function useGetCryptoCatalog({
  enabled = true,
  includeTracked = false,
  platformId,
  stablecoinsOnly = false,
}: UseGetCryptoCatalogOptions = {}) {
  let params: { stablecoinsOnly: true } | { platformId: string } | { includeTracked: boolean } = { includeTracked };
  if (platformId) params = { platformId };
  if (stablecoinsOnly) params = { stablecoinsOnly: true };

  return useQuery<CryptoCatalogResponse>({
    queryKey: ['getCryptoCatalog', params],
    queryFn: () => getCryptoCatalog(params),
    enabled,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
