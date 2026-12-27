import { ApiError } from '@/shared/errors/ApiError.ts';
import type { CryptoCatalogResponse } from '../types/responses/cryptoCatalogResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function isCatalogCrypto(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.coinGeckoId === 'string' &&
    typeof value.coinMarketCapId === 'number' &&
    Number.isSafeInteger(value.coinMarketCapId) &&
    value.coinMarketCapId > 0 &&
    (value.name === null || typeof value.name === 'string') &&
    (value.ticker === null || typeof value.ticker === 'string') &&
    (value.image === null || typeof value.image === 'string')
  );
}

function isCryptoCatalogResponse(value: unknown): value is CryptoCatalogResponse {
  return isRecord(value) && Array.isArray(value.cryptos) && value.cryptos.every(isCatalogCrypto);
}

interface GetCryptoCatalogOptions {
  includeTracked?: boolean;
  platformId?: string;
  stablecoinsOnly?: boolean;
}

export async function getCryptoCatalog({
  includeTracked = false,
  platformId,
  stablecoinsOnly = false,
}: GetCryptoCatalogOptions = {}): Promise<CryptoCatalogResponse> {
  let params: { stablecoinsOnly: true } | { platformId: string } | { includeTracked: boolean } = { includeTracked };
  if (platformId) params = { platformId };
  if (stablecoinsOnly) params = { stablecoinsOnly: true };

  const response = await cryptoBalanceTrackerApi.get<unknown>('/v1/cryptos/catalog', {
    params,
  });

  if (!isCryptoCatalogResponse(response.data)) {
    throw new ApiError('Unexpected crypto catalog response format');
  }

  return response.data;
}
