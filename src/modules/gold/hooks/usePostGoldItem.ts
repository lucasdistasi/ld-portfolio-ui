import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postGoldItem } from '../api/postGoldItem.ts';

export function usePostGoldItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postGoldItem,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getGoldItems'] });
      void queryClient.invalidateQueries({ queryKey: ['getBalanceByType'] });
      void queryClient.invalidateQueries({ queryKey: ['getTotalBalance'] });
      void queryClient.invalidateQueries({ queryKey: ['getBalanceHistory'] });
      void queryClient.invalidateQueries({ queryKey: ['getTroyOuncePrice'] });
      setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: ['getGoldTransactions'] });
      }, 3000);
    },
  });
}
