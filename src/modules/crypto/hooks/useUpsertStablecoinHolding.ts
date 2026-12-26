import { useMutation, useQueryClient } from '@tanstack/react-query';
import { upsertStablecoinHolding } from '../api/upsertStablecoinHolding.ts';

export function useUpsertStablecoinHolding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: upsertStablecoinHolding,
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getAllCryptoInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoCatalog'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoChanges'] }),
        queryClient.invalidateQueries({ queryKey: ['getAssetChanges'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoDetails'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDetails'] }),
      ]);
    },
  });
}
