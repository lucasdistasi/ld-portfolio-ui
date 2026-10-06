import { portfolioBalanceTrackerApi } from './client.ts';
import type { TopAssetsByBalanceResponse } from '../types/responses/topAssetsByBalanceResponse.ts';

export const getTopAssetsByBalance = async (): Promise<TopAssetsByBalanceResponse> => {
  const response = await portfolioBalanceTrackerApi.get<TopAssetsByBalanceResponse>('/v1/portfolio/top-assets');
  return response.data;
};
