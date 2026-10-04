import { useMutation, useQueryClient } from '@tanstack/react-query';
import { postGoldItem } from '../api/postGoldItem.ts';

export function usePostGoldItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postGoldItem,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getGoldItems'] }),
        queryClient.invalidateQueries({ queryKey: ['getBalanceByType'] }),
        queryClient.invalidateQueries({ queryKey: ['getTotalBalance'] }),
        queryClient.invalidateQueries({ queryKey: ['getBalanceHistory'] }),
        queryClient.invalidateQueries({ queryKey: ['getTroyOuncePrice'] }),
        queryClient.invalidateQueries({ queryKey: ['getTotalBalancesSummary'] }),
        queryClient.invalidateQueries({ queryKey: ['getPortfolioAllocation'] }),
        queryClient.invalidateQueries({ queryKey: ['getTopAssetsByBalance'] }),
        queryClient.invalidateQueries({ queryKey: ['getDatesBalance'] }),
        queryClient.invalidateQueries({ queryKey: ['getLatestTransactions'] }),
      ]);
      setTimeout(() => {
        void queryClient.invalidateQueries({ queryKey: ['getGoldTransactions'] });
      }, 3000);
    },
  });
}
