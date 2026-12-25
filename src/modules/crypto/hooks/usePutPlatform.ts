import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putPlatform } from '../api/putPlatform.ts';

export function usePutPlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: putPlatform,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getPlatforms'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformsBalanceInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDetails'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDistribution'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoDetails'] }),
      ]);
    },
  });
}
