import { useQuery } from '@tanstack/react-query';
import { getGoalById } from '../api/getGoalById.ts';
import type { CryptoGoalResponse } from '../types/responses/cryptoGoalResponse.ts';

export function useGetGoalById(goalId: string, enabled = true) {
  return useQuery<CryptoGoalResponse>({
    queryKey: ['getGoalById', goalId],
    queryFn: () => getGoalById(goalId),
    enabled: enabled && goalId.length > 0,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
