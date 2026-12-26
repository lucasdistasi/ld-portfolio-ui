import { aurumBalanceTrackerApi } from './client.ts';
import type { GoldItemResponse } from '../types/responses/aurumResponse.ts';
import type { GoldTransactionRequest } from '../types/requests/goldItemRequest.ts';

export const postGoldItem = async (data: GoldTransactionRequest, idempotencyKey: string): Promise<GoldItemResponse> => {
  const response = await aurumBalanceTrackerApi.post<GoldItemResponse>('/v1/aurum', data, {
    headers: {
      'Idempotency-Key': idempotencyKey,
    },
  });
  return response.data;
};
