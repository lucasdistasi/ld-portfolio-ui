import type { PlatformRequest } from '../types/requests/platformRequest.ts';
import type { PlatformResponse } from '../types/responses/platformResponse.ts';
import { cryptoBalanceTrackerApi } from './client.ts';

interface UpdatePlatformParams {
  platformId: string;
  platform: PlatformRequest;
}

export const putPlatform = async ({ platformId, platform }: UpdatePlatformParams): Promise<PlatformResponse> => {
  const response = await cryptoBalanceTrackerApi.put<PlatformResponse>(
    `/v1/platforms/${encodeURIComponent(platformId)}`,
    platform,
  );
  return response.data;
};
