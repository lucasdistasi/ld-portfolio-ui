import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '@/shared/errors/ApiError';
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
    onSuccess: invalidateTransferQueries,
    onError: (error) => {
      if (error instanceof ApiError && error.problem?.status === 400) {
        return invalidateTransferQueries();
      }
    },
  });

  function invalidateTransferQueries() {
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: ['getCryptoDetails'] }),
      queryClient.invalidateQueries({ queryKey: ['getPlatformDetails'] }),
      queryClient.invalidateQueries({ queryKey: ['getAllCryptoInsights'] }),
      queryClient.invalidateQueries({ queryKey: ['getPlatformsBalanceInsights'] }),
      queryClient.invalidateQueries({ queryKey: ['getPlatformDistribution'] }),
    ]).then(() => undefined);
  }
}
