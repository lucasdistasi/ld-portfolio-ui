import { useQuery } from '@tanstack/react-query';
import { getAssetChanges } from '@/modules/portfolio/api/getAssetChanges.ts';
import type { AssetChangesResponse } from '@/modules/portfolio/types/responses/assetChangesResponse.ts';

export function useGetAssetChanges() {
  return useQuery<AssetChangesResponse | null, Error>({
    queryKey: ['getAssetChanges'],
    queryFn: getAssetChanges,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
