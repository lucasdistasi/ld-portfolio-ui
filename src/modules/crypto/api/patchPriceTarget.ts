import type { UpdateCryptoPriceTargetRequest } from '../types/requests/updateCryptoPriceTargetRequest.ts';
import type { CryptoPriceTargetResponse } from '../types/responses/cryptoPriceTargetResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export async function patchPriceTarget(
  priceTargetId: string,
  request: UpdateCryptoPriceTargetRequest,
): Promise<CryptoPriceTargetResponse> {
  const response = await cryptoBalanceTrackerApi.patch<CryptoPriceTargetResponse>(
    `/v1/price-targets/${encodeURIComponent(priceTargetId)}`,
    request,
  );

  return response.data;
}
