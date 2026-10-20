import { useQuery } from '@tanstack/react-query';
import { getBrokerDetails } from '../api/getBrokerDetails.ts';
import type { BrokerDetailsResponse } from '../types/responses/brokerDetailsResponse.ts';

export function useGetBrokerDetails(brokerId: string) {
  return useQuery<BrokerDetailsResponse | null>({
    queryKey: ['getBrokerDetails', brokerId],
    queryFn: () => getBrokerDetails(brokerId),
    enabled: Boolean(brokerId),
    staleTime: 60_000,
    gcTime: 300_000,
    retry: false,
  });
}
