import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CryptoPriceTargetResponse } from '../types/responses/cryptoPriceTargetResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export interface GetPriceTargetsParams {
  page?: number;
  size?: number;
}

export async function getPriceTargets(
  params: GetPriceTargetsParams = {},
): Promise<PageResponse<CryptoPriceTargetResponse>> {
  const response = await cryptoBalanceTrackerApi.get<PageResponse<CryptoPriceTargetResponse>>('/v1/price-targets', {
    params,
  });

  return response.data;
}
