import { useQuery } from '@tanstack/react-query';
import { getPortfolioAllocation } from '../api/getPortfolioAllocation.ts';
import type { PortfolioAllocationResponse } from '../types/responses/portfolioAllocationResponse.ts';

export function useGetPortfolioAllocation() {
  return useQuery<PortfolioAllocationResponse>({
    queryKey: ['getPortfolioAllocation'],
    queryFn: () => getPortfolioAllocation(),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
