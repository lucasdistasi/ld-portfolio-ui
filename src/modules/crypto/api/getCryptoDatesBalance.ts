import { ApiError } from '@/shared/errors/ApiError.ts';
import type { DateRange } from '@/shared/types/date-range.ts';
import type { CryptoDatesBalanceResponse } from '../types/responses/cryptoDatesBalanceResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function isCryptoDatesBalanceResponse(value: unknown): value is CryptoDatesBalanceResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.balances) &&
    value.balances.every(
      (balance) => isRecord(balance) && typeof balance.date === 'string' && typeof balance.balance === 'string',
    ) &&
    typeof value.percentageChange === 'number' &&
    Number.isFinite(value.percentageChange) &&
    typeof value.absoluteChange === 'string'
  );
}

export const getCryptoDatesBalance = async (dateRange: DateRange): Promise<CryptoDatesBalanceResponse> => {
  const response = await cryptoBalanceTrackerApi.get<unknown>('/v1/insights/dates-balances', {
    params: { dateRange },
  });
  const data = response.data;

  if (!isCryptoDatesBalanceResponse(data)) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
