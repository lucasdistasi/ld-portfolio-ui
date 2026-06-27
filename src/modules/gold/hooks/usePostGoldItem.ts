import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postGoldItem } from '../api/postGoldItem.ts';

export function usePostGoldItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postGoldItem,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getGoldItems'] });
    },
  });
}
