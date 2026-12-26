import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';
import { createUuidV7 } from '@/shared/utils/createUuidV7';
import { postGoldItem } from '../api/postGoldItem.ts';
import type { GoldTransactionRequest } from '../types/requests/goldItemRequest.ts';

interface PostGoldItemVariables {
  request: GoldTransactionRequest;
  idempotencyKey: string;
}

export function usePostGoldItem() {
  const queryClient = useQueryClient();
  const previousAttemptRef = useRef<PostGoldItemVariables | null>(null);

  const mutation = useMutation({
    mutationFn: ({ request, idempotencyKey }: PostGoldItemVariables) => postGoldItem(request, idempotencyKey),
    onSuccess: async (_response, { idempotencyKey }) => {
      if (previousAttemptRef.current?.idempotencyKey === idempotencyKey) {
        previousAttemptRef.current = null;
      }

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

  const mutateAsync = (request: GoldTransactionRequest) => {
    const previousAttempt = previousAttemptRef.current;
    const isRetryOfSameRequest =
      previousAttempt !== null && JSON.stringify(previousAttempt.request) === JSON.stringify(request);
    const idempotencyKey = isRetryOfSameRequest ? previousAttempt.idempotencyKey : createUuidV7();

    previousAttemptRef.current = { request, idempotencyKey };

    return mutation.mutateAsync({ request, idempotencyKey });
  };

  return { ...mutation, mutateAsync };
}
