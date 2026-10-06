import { useQuery } from '@tanstack/react-query';
import type { TopAssetsByBalanceResponse } from '../types/responses/topAssetsByBalanceResponse.ts';
import { getTopAssetsByBalance } from '../api/getTopAssetsByBalance.ts';

export function useGetTopAssetsByBalance() {
  return useQuery<TopAssetsByBalanceResponse, Error, TopAssetsByBalanceResponse['data']>({
    queryKey: ['getTopAssetsByBalance'],
    queryFn: () => getTopAssetsByBalance(),
    select: (response) => response.data,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
