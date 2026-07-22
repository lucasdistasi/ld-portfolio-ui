import { useQuery } from '@tanstack/react-query';
import type { BrokerResponse } from '../types/responses/brokerResponse.ts';
import { getBrokers } from '../api/getBrokers.ts';

export function useGetBrokers(enabled = true) {
  return useQuery<BrokerResponse[]>({
    queryKey: ['getBrokers'],
    queryFn: getBrokers,
    staleTime: 60_000,
    gcTime: 300_000,
    enabled,
  });
}
