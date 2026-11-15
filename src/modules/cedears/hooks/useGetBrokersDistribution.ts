import { useQuery } from '@tanstack/react-query';
import { getBrokersDistribution } from '../api/getBrokersDistribution.ts';
import type { BrokerBalanceResponse } from '../types/responses/brokerBalanceResponse.ts';

export function useGetBrokersDistribution() {
  return useQuery<BrokerBalanceResponse[] | null>({
    queryKey: ['getBrokersDistribution'],
    queryFn: getBrokersDistribution,
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
