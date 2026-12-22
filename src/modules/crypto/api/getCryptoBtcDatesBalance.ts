import { ApiError } from '@/shared/errors/ApiError.ts';
import type { DateRange } from '@/shared/types/date-range.ts';
import type { CryptoBtcDatesBalanceResponse } from '../types/responses/cryptoBtcDatesBalanceResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const DECIMAL_STRING_PATTERN = /^-?\d+(?:\.\d+)?$/;

const isFiniteDecimal = (value: unknown): value is string =>
  typeof value === 'string' && DECIMAL_STRING_PATTERN.test(value) && Number.isFinite(Number(value));

function isCryptoBtcDatesBalanceResponse(value: unknown): value is CryptoBtcDatesBalanceResponse {
  return (
    isRecord(value) &&
    Array.isArray(value.balances) &&
    value.balances.every(
      (balance) =>
        isRecord(balance) &&
        typeof balance.date === 'string' &&
        (balance.balance === null || isFiniteDecimal(balance.balance)),
    ) &&
    (value.percentageChange === null ||
      (typeof value.percentageChange === 'number' && Number.isFinite(value.percentageChange))) &&
    (value.absoluteChange === null || isFiniteDecimal(value.absoluteChange))
  );
}

export const getCryptoBtcDatesBalance = async (dateRange: DateRange): Promise<CryptoBtcDatesBalanceResponse> => {
  const response = await cryptoBalanceTrackerApi.get<unknown>('/v1/insights/btc-dates-balances', {
    params: { dateRange },
  });
  const data = response.data;

  if (!isCryptoBtcDatesBalanceResponse(data)) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
