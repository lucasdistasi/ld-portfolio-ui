import { aurumBalanceTrackerApi } from './client.ts';
import type { AurumResponse } from '../types/responses/aurumResponse.ts';
import type { GoldTransactionRequest } from '../types/requests/goldItemRequest.ts';

export const postGoldItem = async (data: GoldTransactionRequest): Promise<AurumResponse> => {
  const response = await aurumBalanceTrackerApi.post<AurumResponse>('/v1/aurum', data);
  return response.data;
};
