import { useQuery } from '@tanstack/react-query';
import { getGoldItems, type GetGoldItemsParams } from '../api/getGoldItems.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { AurumResponse } from '../types/responses/aurumResponse.ts';

export function useGetGoldItems(params: GetGoldItemsParams) {
  return useQuery<PageResponse<AurumResponse>>({
    queryKey: ['getGoldItems', params.page, params.size],
    queryFn: () => getGoldItems(params),
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });
}
