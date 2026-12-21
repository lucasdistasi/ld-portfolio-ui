import { useQuery } from '@tanstack/react-query';
import { getCedearChanges } from '@/modules/cedears/api/getCedearChanges.ts';
import type { CedearChangesResponse } from '@/modules/cedears/types/responses/cedearChangesResponse.ts';

export function useGetCedearChanges() {
  return useQuery<CedearChangesResponse[]>({
    queryKey: ['getCedearChanges'],
    queryFn: getCedearChanges,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
