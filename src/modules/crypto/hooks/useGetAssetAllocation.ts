import { useQuery } from '@tanstack/react-query';
import { getAssetAllocation } from '../api/getAssetAllocation.ts';
import type { AssetAllocationResponse } from '../types/responses/assetAllocationResponse.ts';

export function useGetAssetAllocation() {
  return useQuery<AssetAllocationResponse>({
    queryKey: ['getAssetAllocation'],
    queryFn: getAssetAllocation,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
