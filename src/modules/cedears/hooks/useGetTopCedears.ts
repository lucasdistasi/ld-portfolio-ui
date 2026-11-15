import { useQuery } from '@tanstack/react-query';
import { getTopCedears } from '../api/getTopCedears.ts';
import type { TopCedearsResponse } from '../types/responses/topCedearResponse.ts';

export function useGetTopCedears() {
  return useQuery<TopCedearsResponse | null>({
    queryKey: ['getTopCedears'],
    queryFn: getTopCedears,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
