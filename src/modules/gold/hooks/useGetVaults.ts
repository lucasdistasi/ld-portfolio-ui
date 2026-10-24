import { useQuery } from '@tanstack/react-query';
import type { VaultResponse } from '../types/responses/vaultResponse.ts';
import { getVaults } from '../api/getVaults.ts';

export function useGetVaults(enabled = true) {
  return useQuery<VaultResponse[]>({
    queryKey: ['getVaults'],
    queryFn: getVaults,
    staleTime: 60_000,
    gcTime: 300_000,
    enabled,
  });
}
