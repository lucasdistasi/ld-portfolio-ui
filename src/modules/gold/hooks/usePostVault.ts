import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postVault } from '../api/postVault.ts';

export function usePostVault() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postVault,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getVaults'] });
    },
  });
}
