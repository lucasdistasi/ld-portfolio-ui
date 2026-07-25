import { useQuery } from '@tanstack/react-query';
import { getBalanceHistory } from '../api/getBalanceHistory.ts';
import type { HistoricalBalanceResponse } from '../types/responses/historicalBalanceResponse.ts';
import type { DateRange } from '@/shared/types/date-range.ts';

export function useGetBalanceHistory(dateRange: DateRange) {
  return useQuery<HistoricalBalanceResponse | null>({
    queryKey: ['getBalanceHistory', dateRange],
    queryFn: () => getBalanceHistory(dateRange),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
