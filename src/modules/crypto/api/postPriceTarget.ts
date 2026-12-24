import type { CryptoPriceTargetResponse } from '../types/responses/cryptoPriceTargetResponse.ts';
import type { CreateCryptoPriceTargetRequest } from '../types/requests/createCryptoPriceTargetRequest.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export async function postPriceTarget(request: CreateCryptoPriceTargetRequest): Promise<CryptoPriceTargetResponse> {
  const response = await cryptoBalanceTrackerApi.post<CryptoPriceTargetResponse>('/v1/price-targets', request);

  return response.data;
}
