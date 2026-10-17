import type { PlatformRequest } from '../types/requests/platformRequest.ts';
import type { PlatformResponse } from '../types/responses/platformResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

export const postPlatform = async (data: PlatformRequest): Promise<PlatformResponse> => {
  const response = await cryptoBalanceTrackerApi.post<PlatformResponse>('/v1/platforms', data);
  return response.data;
};
