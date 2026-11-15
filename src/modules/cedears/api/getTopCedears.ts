import { cedearsBalanceTrackerApi } from './client.ts';
import type { TopCedearsResponse } from '../types/responses/topCedearResponse.ts';

export const getTopCedears = async (): Promise<TopCedearsResponse | null> => {
  const response = await cedearsBalanceTrackerApi.get<TopCedearsResponse>('/v1/insights/top-cedears');

  if (response.status === 204 || !response.data) {
    return null;
  }

  return response.data;
};
