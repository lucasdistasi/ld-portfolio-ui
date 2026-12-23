import { useQuery } from '@tanstack/react-query';
import { getGoals, type GetGoalsParams } from '../api/getGoals.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CryptoGoalResponse } from '../types/responses/cryptoGoalResponse.ts';

export function useGetGoals(params: GetGoalsParams) {
  return useQuery<PageResponse<CryptoGoalResponse>>({
    queryKey: ['getGoals', params],
    queryFn: () => getGoals(params),
    staleTime: 60_000,
    gcTime: 300_000,
    placeholderData: (previousData) => previousData,
  });
}
