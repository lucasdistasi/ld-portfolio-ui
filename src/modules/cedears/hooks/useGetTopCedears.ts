import { useQuery } from '@tanstack/react-query';
import { getTopCedears } from '../api/getTopCedears.ts';
import type { TopCedearResponse, CedearsCurrency } from '../types/responses/topCedearResponse.ts';

export function useGetTopCedears(currency: CedearsCurrency) {
  return useQuery<TopCedearResponse[] | null>({
    queryKey: ['getTopCedears', currency],
    queryFn: () => getTopCedears(currency),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
