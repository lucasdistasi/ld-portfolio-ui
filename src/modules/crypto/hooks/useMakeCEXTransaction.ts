import { useMutation, useQueryClient } from '@tanstack/react-query';
import { makeCEXTransaction } from '../api/makeCEXTransaction.ts';
import type { CryptoTransactionRequest } from '../types/requests/cryptoTransactionRequest.ts';

interface MakeCEXTransactionVariables {
  request: CryptoTransactionRequest;
  idempotencyKey: string;
}

export function useMakeCEXTransaction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ request, idempotencyKey }: MakeCEXTransactionVariables) =>
      makeCEXTransaction(request, idempotencyKey),
    onSuccess: (_data, { request }) => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['getTransactionHoldings', request.platformId] }),
        queryClient.invalidateQueries({ queryKey: ['getAllCryptoInsights'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoCatalog'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoChanges'] }),
        queryClient.invalidateQueries({ queryKey: ['getAssetChanges'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoTransactions'] }),
        queryClient.invalidateQueries({ queryKey: ['getCryptoDetails'] }),
        queryClient.invalidateQueries({ queryKey: ['getPlatformDetails'] }),
      ]);
    },
  });
}
