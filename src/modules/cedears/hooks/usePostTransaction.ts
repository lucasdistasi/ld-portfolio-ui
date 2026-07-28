import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postTransaction } from '../api/postTransaction.ts';

export function usePostTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postTransaction,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['getCedearsInsights'] });
      void queryClient.invalidateQueries({ queryKey: ['getBalanceSummary'] });
      void queryClient.invalidateQueries({ queryKey: ['getTopCedears'] });
      void queryClient.invalidateQueries({ queryKey: ['getTopGainer'] });
      void queryClient.invalidateQueries({ queryKey: ['getBalanceHistory'] });
      void queryClient.invalidateQueries({ queryKey: ['getCedearTransactions'] });
    },
  });
}
