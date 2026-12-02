import { useMutation } from '@tanstack/react-query';
import { upsertStablecoinHolding } from '../api/upsertStablecoinHolding.ts';

export function useUpsertStablecoinHolding() {
  return useMutation({
    mutationFn: upsertStablecoinHolding,
  });
}
