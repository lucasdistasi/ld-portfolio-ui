import { portfolioBalanceTrackerApi } from 'src/modules/portfolio/api/client.ts';
import type { TopAssetsByBalanceResponse } from '../types/responses/topAssetsByBalanceResponse.ts';

export const getTopAssetsByBalance =
  async (): Promise<TopAssetsByBalanceResponse> => {
    const response =
      await portfolioBalanceTrackerApi.get<TopAssetsByBalanceResponse>(
        '/top-assets',
      );
    return response.data;
  };
