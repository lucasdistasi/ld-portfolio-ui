import { cedearsBalanceTrackerApi } from './client.ts';
import type { TopCedearResponse, CedearsCurrency } from '../types/responses/topCedearResponse.ts';

export const getTopCedears = async (currency: CedearsCurrency): Promise<TopCedearResponse[] | null> => {
  const response = await cedearsBalanceTrackerApi.get<TopCedearResponse[]>('/v1/insights/top-cedears', {
    params: { currency },
  });

  if (response.status === 204 || !response.data) {
    return null;
  }

  return response.data;
};
