import { useQuery } from '@tanstack/react-query';
import { getPlatformDetails } from '../api/getPlatformDetails.ts';
import type { PlatformDetailsResponse } from '../types/responses/platformDetailsResponse.ts';

export function useGetPlatformDetails(platformId: string) {
  return useQuery<PlatformDetailsResponse>({
    queryKey: ['getPlatformDetails', platformId],
    queryFn: () => getPlatformDetails(platformId),
    enabled: platformId.length > 0,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
