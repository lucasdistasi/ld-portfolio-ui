import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postTransaction } from '../api/postTransaction.ts';

export function usePostTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postTransaction,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getCedearsInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getCedearChanges'] }),
        queryClient.invalidateQueries({ queryKey: ['getBalanceSummary'] }),
        queryClient.invalidateQueries({ queryKey: ['getTopCedears'] }),
        queryClient.invalidateQueries({ queryKey: ['getTopGainer'] }),
        queryClient.invalidateQueries({ queryKey: ['getBalanceHistory'] }),
        queryClient.invalidateQueries({ queryKey: ['getCedearTransactions'] }),
        queryClient.invalidateQueries({ queryKey: ['getTotalBalancesSummary'] }),
        queryClient.invalidateQueries({ queryKey: ['getPortfolioAllocation'] }),
        queryClient.invalidateQueries({ queryKey: ['getTopAssetsByBalance'] }),
        queryClient.invalidateQueries({ queryKey: ['getDatesBalance'] }),
        queryClient.invalidateQueries({ queryKey: ['getLatestTransactions'] }),
        queryClient.invalidateQueries({ queryKey: ['getAssetChanges'] }),
      ]);
    },
  });
}
