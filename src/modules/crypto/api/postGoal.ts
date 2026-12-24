import type { CreateCryptoGoalRequest } from '../types/requests/createCryptoGoalRequest.ts';
import type { CryptoGoalResponse } from '../types/responses/cryptoGoalResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export async function postGoal(request: CreateCryptoGoalRequest): Promise<CryptoGoalResponse> {
  const response = await cryptoBalanceTrackerApi.post<CryptoGoalResponse>('/v1/goals', request);

  return response.data;
}
