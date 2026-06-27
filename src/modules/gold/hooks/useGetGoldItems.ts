import { useQuery } from '@tanstack/react-query';
import { getGoldItems, type GetGoldItemsParams } from '../api/getGoldItems.ts';
import type { PageAurumResponse } from '../types/responses/aurumResponse.ts';

export function useGetGoldItems(params: GetGoldItemsParams) {
  return useQuery<PageAurumResponse>({
    queryKey: ['getGoldItems', params.page],
    queryFn: () => getGoldItems(params),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
