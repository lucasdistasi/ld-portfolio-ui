import type { StablecoinHoldingRequest } from '../types/requests/stablecoinHoldingRequest.ts';
import type { StablecoinHoldingResponse } from '../types/responses/stablecoinHoldingResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const upsertStablecoinHolding = async (data: StablecoinHoldingRequest): Promise<StablecoinHoldingResponse> => {
  const response = await cryptoBalanceTrackerApi.put<StablecoinHoldingResponse>('/v1/cryptos/stablecoins', data);
  return response.data;
};
