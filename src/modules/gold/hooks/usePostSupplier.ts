import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postSupplier } from '../api/postSupplier.ts';

export function usePostSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postSupplier,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getSuppliers'] });
    },
  });
}
