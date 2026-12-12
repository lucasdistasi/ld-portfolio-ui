import { useQuery } from '@tanstack/react-query';
import { DATE_RANGE, type DateRange } from '@/shared/types/date-range.ts';
import { getCryptoDatesBalance } from '../api/getCryptoDatesBalance.ts';
import type { CryptoDatesBalanceResponse } from '../types/responses/cryptoDatesBalanceResponse.ts';

export function useGetCryptoDatesBalance(dateRange: DateRange = DATE_RANGE.ONE_WEEK) {
  return useQuery<CryptoDatesBalanceResponse>({
    queryKey: ['getCryptoDatesBalance', dateRange],
    queryFn: () => getCryptoDatesBalance(dateRange),
    staleTime: 60_000,
    gcTime: 300_000,
  });
}
