import { useMutation, useQueryClient } from '@tanstack/react-query';
import { patchGoal } from '../api/patchGoal.ts';
import type { UpdateCryptoGoalRequest } from '../types/requests/updateCryptoGoalRequest.ts';

interface PatchGoalVariables {
  goalId: string;
  request: UpdateCryptoGoalRequest;
}

export function usePatchGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ goalId, request }: PatchGoalVariables) => patchGoal(goalId, request),
    onSuccess: (updatedGoal, { goalId }) => {
      queryClient.setQueryData(['getGoalById', goalId], updatedGoal);
      void queryClient.invalidateQueries({ queryKey: ['getGoals'] });
    },
  });
}
