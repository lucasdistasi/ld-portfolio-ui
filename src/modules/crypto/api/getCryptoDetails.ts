import { ApiError } from '@/shared/errors/ApiError.ts';
import type { CryptoDetailsResponse } from '../types/responses/cryptoDetailsResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNullableString = (value: unknown): value is string | null => value === null || typeof value === 'string';
const isNullableNumber = (value: unknown): value is number | null => value === null || typeof value === 'number';

function isBalance(value: unknown): boolean {
  return isRecord(value) && isNullableString(value.usd) && isNullableString(value.btc);
}

function isValuation(value: unknown): boolean {
  return isRecord(value) && typeof value.complete === 'boolean' && Number.isInteger(value.unpricedCryptoCount);
}

function isPlatform(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.platformId === 'string' &&
    typeof value.holdingId === 'string' &&
    typeof value.platformName === 'string' &&
    typeof value.quantity === 'string' &&
    isBalance(value.balances) &&
    isNullableNumber(value.allocationPercentage)
  );
}

function isOthers(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.name === 'string' &&
    typeof value.quantity === 'string' &&
    isBalance(value.balances) &&
    isNullableNumber(value.allocationPercentage) &&
    Number.isInteger(value.platformCount)
  );
}

function isCryptoDetailsResponse(value: unknown): value is CryptoDetailsResponse {
  if (!isRecord(value) || !isRecord(value.cryptoInfo)) return false;

  const { cryptoInfo } = value;
  const isValidCryptoInfo =
    typeof cryptoInfo.coingeckoId === 'string' &&
    isNullableString(cryptoInfo.name) &&
    isNullableString(cryptoInfo.symbol) &&
    isNullableString(cryptoInfo.image) &&
    isRecord(cryptoInfo.price) &&
    isNullableString(cryptoInfo.price.usd) &&
    isNullableString(cryptoInfo.price.btc) &&
    (cryptoInfo.valuationStatus === undefined ||
      cryptoInfo.valuationStatus === null ||
      cryptoInfo.valuationStatus === 'UNAVAILABLE');
  const isValidValuation = value.valuation === undefined || value.valuation === null || isValuation(value.valuation);
  const isValidOthers = value.others === null || isOthers(value.others);

  return (
    isValidCryptoInfo &&
    typeof value.quantity === 'string' &&
    isBalance(value.balances) &&
    isValidValuation &&
    Number.isInteger(value.topPlatformsLimit) &&
    Array.isArray(value.platforms) &&
    value.platforms.every(isPlatform) &&
    isValidOthers
  );
}

export const getCryptoDetails = async (coingeckoCryptoId: string): Promise<CryptoDetailsResponse> => {
  const response = await cryptoBalanceTrackerApi.get<unknown>(
    `/v1/insights/cryptos/${encodeURIComponent(coingeckoCryptoId)}`,
  );
  const data = response.data;

  if (!isCryptoDetailsResponse(data)) {
    throw new ApiError('Unexpected response format');
  }

  return data;
};
