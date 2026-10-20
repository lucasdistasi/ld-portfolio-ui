import { useQuery } from '@tanstack/react-query';
import { getCedearDetails } from '../api/getCedearDetails.ts';
import type { CedearDetailsResponse } from '../types/responses/cedearDetailsResponse.ts';

export function useGetCedearDetails(ticker: string) {
  return useQuery<CedearDetailsResponse>({
    queryKey: ['getCedearDetails', ticker],
    queryFn: () => getCedearDetails(ticker),
    enabled: Boolean(ticker),
    staleTime: 60_000,
    gcTime: 300_000,
    retry: false,
  });
}
