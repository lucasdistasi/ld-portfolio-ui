import { useQuery } from '@tanstack/react-query';
import { DATE_RANGE, type DateRange } from '@/shared/types/date-range.ts';
import { getCryptoBtcDatesBalance } from '../api/getCryptoBtcDatesBalance.ts';
import type { CryptoBtcDatesBalanceResponse } from '../types/responses/cryptoBtcDatesBalanceResponse.ts';

export function useGetCryptoBtcDatesBalance(dateRange: DateRange = DATE_RANGE.ONE_WEEK) {
  return useQuery<CryptoBtcDatesBalanceResponse>({
    queryKey: ['getCryptoBtcDatesBalance', dateRange],
    queryFn: () => getCryptoBtcDatesBalance(dateRange),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
