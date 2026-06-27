import { aurumBalanceTrackerApi } from './client.ts';
import type { PageAurumResponse } from '../types/responses/aurumResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export interface GetGoldItemsParams {
  page: number;
}

export const getGoldItems = async ({ page }: GetGoldItemsParams): Promise<PageAurumResponse> => {
  const response = await aurumBalanceTrackerApi.get<PageAurumResponse>('/v1/aurum', {
    params: { page },
  });

  if (response.status === 204 || !response.data) {
    return { page: 0, totalPages: 0, hasNextPage: false, items: [] };
  }

  if (typeof response.data.page !== 'number' || !Array.isArray(response.data.items)) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
