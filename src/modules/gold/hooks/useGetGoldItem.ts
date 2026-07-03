import { useQuery } from '@tanstack/react-query';
import { getGoldItem } from '../api/getGoldItem.ts';
import type { AurumResponse } from '../types/responses/aurumResponse.ts';

export function useGetGoldItem(id: string | null) {
  return useQuery<AurumResponse>({
    queryKey: ['getGoldItem', id],
    queryFn: () => getGoldItem(id!),
    enabled: !!id,
    staleTime: 60_000,
    gcTime: 300_000,
    retry: false,
  });
}
