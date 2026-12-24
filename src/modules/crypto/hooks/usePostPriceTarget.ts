import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postPriceTarget } from '../api/postPriceTarget.ts';

export function usePostPriceTarget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postPriceTarget,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getPriceTargets'] });
    },
  });
}
