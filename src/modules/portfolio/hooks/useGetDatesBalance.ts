import { useQuery } from '@tanstack/react-query';
import type { DatesBalanceResponse } from '@/modules/portfolio/types/responses/datesBalanceResponse.ts';
import { getDatesBalance } from '../api/getDatesBalance.ts';
import { DATE_RANGE, type DateRange } from '@/shared/types/date-range.ts';

export function useGetDatesBalance(dateRange: DateRange = DATE_RANGE.ONE_WEEK) {
  return useQuery<DatesBalanceResponse>({
    queryKey: ['getDatesBalance', dateRange],
    queryFn: () => getDatesBalance(dateRange),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
