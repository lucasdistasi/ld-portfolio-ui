import { aurumBalanceTrackerApi } from './client.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { AurumResponse } from '../types/responses/aurumResponse.ts';
import { ApiError } from '@/shared/errors/ApiError.ts';

export interface GetGoldItemsParams {
  page: number;
}

export const getGoldItems = async ({ page }: GetGoldItemsParams): Promise<PageResponse<AurumResponse>> => {
  const response = await aurumBalanceTrackerApi.get<PageResponse<AurumResponse>>('/v1/aurum', {
    params: { page },
  });

  if (response.status === 204 || !response.data) {
    return { page: 0, totalPages: 0, hasNextPage: false, content: [] };
  }

  if (
    typeof response.data.page !== 'number' ||
    typeof response.data.totalPages !== 'number' ||
    !Array.isArray(response.data.content)
  ) {
    throw new ApiError('Unexpected response format');
  }

  return response.data;
};
