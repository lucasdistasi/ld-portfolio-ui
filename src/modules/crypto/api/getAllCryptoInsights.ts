import { ApiError } from '@/shared/errors/ApiError.ts';
import type {
  AllCryptoInsightResponse,
  AllCryptoInsightsResponse,
} from '../types/responses/allCryptoInsightsResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isNullableString = (value: unknown): value is string | null => value === null || typeof value === 'string';
const isDecimalString = (value: unknown): value is string =>
  typeof value === 'string' && /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value);
const isNullableDecimalString = (value: unknown): value is string | null => value === null || isDecimalString(value);
const isNullableNumber = (value: unknown): value is number | null =>
  value === null || (typeof value === 'number' && Number.isFinite(value));

function isValuation(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.complete === 'boolean' &&
    Number.isInteger(value.unpricedCryptoCount) &&
    Number(value.unpricedCryptoCount) >= 0
  );
}

function isPriceChange(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.changePercentageIn24h === 'number' &&
    Number.isFinite(value.changePercentageIn24h) &&
    typeof value.changePercentageIn7d === 'number' &&
    Number.isFinite(value.changePercentageIn7d) &&
    typeof value.changePercentageIn30d === 'number' &&
    Number.isFinite(value.changePercentageIn30d)
  );
}

function isHistoricalSummary(value: unknown): boolean {
  if (!isRecord(value) || !isRecord(value.averageBuySellPrice) || !isRecord(value.historicalPnl)) return false;

  return (
    isDecimalString(value.averageBuySellPrice.averageBuyPrice) &&
    isDecimalString(value.averageBuySellPrice.averageSellPrice) &&
    isDecimalString(value.historicalPnl.realizedNet) &&
    isDecimalString(value.historicalPnl.realizedPct) &&
    isDecimalString(value.historicalPnl.unrealizedNet) &&
    isDecimalString(value.historicalPnl.unrealizedPct)
  );
}

function isCryptoInsight(value: unknown): value is AllCryptoInsightResponse {
  if (!isRecord(value) || !isRecord(value.price) || !isRecord(value.balances)) return false;

  return (
    typeof value.coingeckoId === 'string' &&
    isNullableString(value.name) &&
    isNullableString(value.symbol) &&
    isNullableString(value.image) &&
    isDecimalString(value.quantity) &&
    isNullableDecimalString(value.price.usd) &&
    isNullableDecimalString(value.price.btc) &&
    isNullableDecimalString(value.balances.usd) &&
    isNullableNumber(value.allocationPercentage) &&
    (value.priceChange === null || isPriceChange(value.priceChange)) &&
    (value.historicalSummary === null || isHistoricalSummary(value.historicalSummary)) &&
    (value.valuationStatus === undefined || value.valuationStatus === null || value.valuationStatus === 'UNAVAILABLE')
  );
}

function isAllCryptoInsightsResponse(value: unknown): value is AllCryptoInsightsResponse {
  if (!isRecord(value) || !isRecord(value.balances) || !Array.isArray(value.cryptos)) return false;

  return (
    isNullableDecimalString(value.balances.usd) &&
    (value.valuation === undefined || value.valuation === null || isValuation(value.valuation)) &&
    value.cryptos.every(isCryptoInsight)
  );
}

export const getAllCryptoInsights = async (): Promise<AllCryptoInsightsResponse> => {
  const response = await cryptoBalanceTrackerApi.get<unknown>('/v1/insights/cryptos');

  if (!isAllCryptoInsightsResponse(response.data)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
