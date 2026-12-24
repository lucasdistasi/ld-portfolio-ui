import type { CryptoGoalResponse } from '../types/responses/cryptoGoalResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export async function getGoalById(goalId: string): Promise<CryptoGoalResponse> {
  const response = await cryptoBalanceTrackerApi.get<CryptoGoalResponse>(`/v1/goals/${encodeURIComponent(goalId)}`);

  return response.data;
}
