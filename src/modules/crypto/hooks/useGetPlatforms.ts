import { useQuery } from '@tanstack/react-query';
import { getPlatforms } from '../api/getPlatforms.ts';
import type { PlatformResponse } from '../types/responses/platformResponse.ts';

export function useGetPlatforms(enabled = true) {
  return useQuery<PlatformResponse[]>({
    queryKey: ['getPlatforms'],
    queryFn: getPlatforms,
    enabled,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
