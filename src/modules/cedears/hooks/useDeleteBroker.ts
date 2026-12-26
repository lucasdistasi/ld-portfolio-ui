import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteBroker } from '../api/deleteBroker.ts';

export function useDeleteBroker() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteBroker,
    onSuccess: async (_result, brokerId) => {
      queryClient.removeQueries({ queryKey: ['getBrokerDetails', brokerId], exact: true });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getBrokers'] }),
        queryClient.invalidateQueries({ queryKey: ['getBrokersDistribution'] }),
        queryClient.invalidateQueries({ queryKey: ['getCedearsInsights'] }),
      ]);
    },
  });
}
