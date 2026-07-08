import { aurumBalanceTrackerApi } from './client.ts';
import type { PageResponse } from '@/shared/types/pageResponse.ts';
import type { AurumResponse } from '../types/responses/aurumResponse.ts';
import { parsePageResponse } from '@/shared/utils/parsePageResponse.ts';

export interface GetGoldItemsParams {
  page: number;
  size?: number;
}

export const getGoldItems = async ({ page, size }: GetGoldItemsParams): Promise<PageResponse<AurumResponse>> => {
  const response = await aurumBalanceTrackerApi.get<PageResponse<AurumResponse>>('/v1/aurum', {
    params: { page, size },
  });

  return parsePageResponse(response);
};
