import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { CryptoGoalResponse } from '../types/responses/cryptoGoalResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export interface GetGoalsParams {
  page?: number;
  size?: number;
}

export async function getGoals(params: GetGoalsParams = {}): Promise<PageResponse<CryptoGoalResponse>> {
  const response = await cryptoBalanceTrackerApi.get<PageResponse<CryptoGoalResponse>>('/v1/goals', {
    params,
  });

  return response.data;
}
