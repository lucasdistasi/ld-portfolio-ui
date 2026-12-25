import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deletePlatform } from '../api/deletePlatform.ts';

export function useDeletePlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePlatform,
    onSuccess: async (_, platformId) => {
      queryClient.removeQueries({ queryKey: ['getPlatformDetails', platformId], exact: true });
      queryClient.removeQueries({ queryKey: ['getTransactionHoldings', platformId], exact: true });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getPlatforms'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformsBalanceInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDistribution'] }),
      ]);
    },
  });
}
