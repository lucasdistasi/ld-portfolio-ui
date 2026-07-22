import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postBroker } from '../api/postBroker.ts';

export function usePostBroker() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postBroker,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getBrokers'] });
    },
  });
}
