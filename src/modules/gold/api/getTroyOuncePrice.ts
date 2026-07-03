import { goldServiceApi } from './client.ts';
import type { TroyOuncePriceResponse } from '../types/responses/troyOuncePriceResponse.ts';

export const getTroyOuncePrice = async (): Promise<TroyOuncePriceResponse> => {
  const response = await goldServiceApi.get<TroyOuncePriceResponse>('/v1/gold/troy-ounce');
  return response.data;
};
