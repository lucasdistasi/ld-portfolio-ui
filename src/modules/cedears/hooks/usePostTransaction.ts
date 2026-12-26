import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { createUuidV7 } from '@/shared/utils/createUuidV7';
import { postTransaction } from '../api/postTransaction.ts';
import type { TransactionRequest } from '../types/requests/transactionRequest.ts';

interface PostTransactionVariables {
  request: TransactionRequest;
  idempotencyKey: string;
}

export function usePostTransaction() {
  const queryClient = useQueryClient();
  const previousAttemptRef = useRef<PostTransactionVariables | null>(null);

  const mutation = useMutation({
    mutationFn: ({ request, idempotencyKey }: PostTransactionVariables) => postTransaction(request, idempotencyKey),
    onSuccess: async (_data, { idempotencyKey }) => {
      if (previousAttemptRef.current?.idempotencyKey === idempotencyKey) {
        previousAttemptRef.current = null;
      }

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

  const mutateAsync = (request: TransactionRequest) => {
    const previousAttempt = previousAttemptRef.current;
    const isRetryOfSameRequest =
      previousAttempt !== null && JSON.stringify(previousAttempt.request) === JSON.stringify(request);
    const idempotencyKey = isRetryOfSameRequest ? previousAttempt.idempotencyKey : createUuidV7();

    previousAttemptRef.current = { request, idempotencyKey };

    return mutation.mutateAsync({ request, idempotencyKey });
  };

  return { ...mutation, mutateAsync };
}
