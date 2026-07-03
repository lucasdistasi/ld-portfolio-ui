import { aurumBalanceTrackerApi } from './client.ts';
import type { AurumResponse } from '../types/responses/aurumResponse.ts';

export const getGoldItem = async (id: string): Promise<AurumResponse> => {
  const response = await aurumBalanceTrackerApi.get<AurumResponse>(`/v1/aurum/${id}`);
  return response.data;
};
