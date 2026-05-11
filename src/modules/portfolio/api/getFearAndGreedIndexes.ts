import { portfolioBalanceTrackerApi } from 'src/modules/portfolio/api/client.ts';
import type { FearAndGreedIndexResponse } from '@/modules/portfolio/types/responses/fearAndGreedIndexResponse.ts';

export const getFearAndGreedIndexes =
  async (): Promise<FearAndGreedIndexResponse> => {
    const response =
      await portfolioBalanceTrackerApi.get<FearAndGreedIndexResponse>(
        '/fear-and-greed-index',
      );
    return response.data;
  };
