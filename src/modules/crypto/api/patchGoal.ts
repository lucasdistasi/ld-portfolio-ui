import type { UpdateCryptoGoalRequest } from '../types/requests/updateCryptoGoalRequest.ts';
import type { CryptoGoalResponse } from '../types/responses/cryptoGoalResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export async function patchGoal(goalId: string, request: UpdateCryptoGoalRequest): Promise<CryptoGoalResponse> {
  const response = await cryptoBalanceTrackerApi.patch<CryptoGoalResponse>(
    `/v1/goals/${encodeURIComponent(goalId)}`,
    request,
  );

  return response.data;
}
