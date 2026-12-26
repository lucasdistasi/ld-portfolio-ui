import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putBroker } from '../api/putBroker.ts';

export function usePutBroker() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: putBroker,
    onSuccess: async (_broker, { brokerId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getBrokers'] }),
        queryClient.invalidateQueries({ queryKey: ['getBrokerDetails', brokerId], exact: true }),
      ]);
    },
  });
}
