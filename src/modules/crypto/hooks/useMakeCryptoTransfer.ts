import { useMutation, useQueryClient } from '@tanstack/react-query';
import { makeCryptoTransfer } from '../api/makeCryptoTransfer.ts';
import type { CryptoTransferRequest } from '../types/requests/cryptoTransferRequest.ts';

interface MakeCryptoTransferVariables {
  request: CryptoTransferRequest;
  idempotencyKey: string;
}

export function useMakeCryptoTransfer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ request, idempotencyKey }: MakeCryptoTransferVariables) =>
      makeCryptoTransfer(request, idempotencyKey),
    onSuccess: () => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getCryptoDetails'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDetails'] }),
        queryClient.invalidateQueries({ queryKey: ['getAllCryptoInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformsBalanceInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDistribution'] }),
      ]);
    },
  });
}
