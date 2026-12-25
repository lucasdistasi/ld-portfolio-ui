import { useMutation, useQueryClient } from '@tanstack/react-query';
import { patchPriceTarget } from '../api/patchPriceTarget.ts';
import type { UpdateCryptoPriceTargetRequest } from '../types/requests/updateCryptoPriceTargetRequest.ts';

interface PatchPriceTargetVariables {
  priceTargetId: string;
  request: UpdateCryptoPriceTargetRequest;
}

export function usePatchPriceTarget() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ priceTargetId, request }: PatchPriceTargetVariables) => patchPriceTarget(priceTargetId, request),
    onSuccess: (updatedPriceTarget, { priceTargetId }) => {
      queryClient.setQueryData(['getPriceTargetById', priceTargetId], updatedPriceTarget);
      void queryClient.invalidateQueries({ queryKey: ['getPriceTargets'] });
    },
  });
}
