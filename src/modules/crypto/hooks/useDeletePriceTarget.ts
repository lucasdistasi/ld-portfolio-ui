import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deletePriceTarget } from '../api/deletePriceTarget.ts';

export function useDeletePriceTarget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePriceTarget,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getPriceTargets'] });
    },
  });
}
