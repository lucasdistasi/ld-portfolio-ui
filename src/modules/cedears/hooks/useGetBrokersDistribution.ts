import { useQuery } from '@tanstack/react-query';
import { getBrokersDistribution } from '../api/getBrokersDistribution.ts';
import type { BrokerBalanceResponse } from '../types/responses/brokerBalanceResponse.ts';

type Currency = 'ARS' | 'USD';

export function useGetBrokersDistribution(currency: Currency) {
  return useQuery<BrokerBalanceResponse[] | null>({
    queryKey: ['getBrokersDistribution', currency],
    queryFn: () => getBrokersDistribution(currency),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
