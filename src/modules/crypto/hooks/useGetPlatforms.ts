import { useQuery } from '@tanstack/react-query';
import { getPlatforms } from '../api/getPlatforms.ts';
import type { PlatformResponse } from '../types/responses/platformResponse.ts';

export function useGetPlatforms() {
  return useQuery<PlatformResponse[]>({
    queryKey: ['getPlatforms'],
    queryFn: getPlatforms,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
