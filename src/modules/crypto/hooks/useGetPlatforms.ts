import { useQuery } from '@tanstack/react-query';
import { getPlatforms } from '../api/getPlatforms.ts';
import type { PlatformResponse } from '../types/responses/platformResponse.ts';

interface UseGetPlatformsOptions {
  enabled?: boolean;
}

export function useGetPlatforms({ enabled = true }: UseGetPlatformsOptions = {}) {
  return useQuery<PlatformResponse[]>({
    queryKey: ['getPlatforms'],
    queryFn: getPlatforms,
    enabled,
    staleTime: 0,
    gcTime: 300_000,
  });
}
