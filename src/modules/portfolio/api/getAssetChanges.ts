import { portfolioBalanceTrackerApi } from './client.ts';
import type { AssetChangesResponse } from '../types/responses/assetChangesResponse.ts';

export const getAssetChanges = async (): Promise<AssetChangesResponse | null> => {
  const response = await portfolioBalanceTrackerApi.get<AssetChangesResponse>('/v1/portfolio/assets/change');
  return response.status === 204 ? null : response.data;
};
