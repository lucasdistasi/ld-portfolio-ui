import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postGoal } from '../api/postGoal.ts';

export function usePostGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postGoal,
    onSuccess: (goal) => {
      queryClient.setQueryData(['getGoalById', goal.id], goal);
      void queryClient.invalidateQueries({ queryKey: ['getGoals'] });
    },
  });
}
