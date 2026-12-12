import { ApiError } from '@/shared/errors/ApiError.ts';
import type { PlatformDetailsResponse } from '../types/responses/platformDetailsResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNullableString = (value: unknown): value is string | null => value === null || typeof value === 'string';
const isNullableNumber = (value: unknown): value is number | null => value === null || typeof value === 'number';

function isBalance(value: unknown): boolean {
  return (
    isRecord(value) && isNullableString(value.usd) && (!Object.hasOwn(value, 'btc') || isNullableString(value.btc))
  );
}

function isValuation(value: unknown): boolean {
  return isRecord(value) && typeof value.complete === 'boolean' && Number.isInteger(value.unpricedCryptoCount);
}

function isPlatformInfo(value: unknown): boolean {
  return (
    isRecord(value) && typeof value.id === 'string' && typeof value.name === 'string' && typeof value.type === 'string'
  );
}

function isCrypto(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.holdingId === 'string' &&
    typeof value.coingeckoId === 'string' &&
    isNullableString(value.name) &&
    isNullableString(value.symbol) &&
    isNullableString(value.image) &&
    typeof value.quantity === 'string' &&
    isBalance(value.balances) &&
    isNullableNumber(value.allocationPercentage) &&
    (value.valuationStatus === undefined || value.valuationStatus === null || value.valuationStatus === 'UNAVAILABLE')
  );
}

function isOthers(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    isBalance(value.balances) &&
    typeof value.allocationPercentage === 'number' &&
    Number.isInteger(value.cryptoCount)
  );
}

function isPlatformDetailsResponse(value: unknown): value is PlatformDetailsResponse {
  if (!isRecord(value)) return false;

  const isValidValuation = value.valuation === undefined || value.valuation === null || isValuation(value.valuation);

  return (
    isPlatformInfo(value.platformInfo) &&
    isBalance(value.balances) &&
    isValidValuation &&
    Number.isInteger(value.topCryptosLimit) &&
    Array.isArray(value.cryptos) &&
    value.cryptos.every(isCrypto) &&
    (value.others === null || isOthers(value.others))
  );
}

export const getPlatformDetails = async (platformId: string): Promise<PlatformDetailsResponse> => {
  const response = await cryptoBalanceTrackerApi.get<unknown>(
    `/v1/insights/platforms/${encodeURIComponent(platformId)}`,
  );
  const data = response.data;

  if (!isPlatformDetailsResponse(data)) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
