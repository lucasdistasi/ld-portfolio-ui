import type { CryptoPriceTargetResponse } from '../types/responses/cryptoPriceTargetResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export async function getPriceTargetById(priceTargetId: string): Promise<CryptoPriceTargetResponse> {
  const response = await cryptoBalanceTrackerApi.get<CryptoPriceTargetResponse>(
    `/v1/price-targets/${encodeURIComponent(priceTargetId)}`,
  );

  return response.data;
}
