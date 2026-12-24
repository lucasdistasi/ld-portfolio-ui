import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteGoal } from '../api/deleteGoal.ts';

export function useDeleteGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteGoal,
    onSuccess: (_data, goalId) => {
      queryClient.removeQueries({ queryKey: ['getGoalById', goalId], exact: true });
      void queryClient.invalidateQueries({ queryKey: ['getGoals'] });
    },
  });
}
