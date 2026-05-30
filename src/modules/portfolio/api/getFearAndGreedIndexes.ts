import { portfolioBalanceTrackerApi } from './client.ts';
import type { FearAndGreedIndexResponse } from '@/modules/portfolio/types/responses/fearAndGreedIndexResponse.ts';

const MOCK_RESPONSE: FearAndGreedIndexResponse = {
  data: {
    crypto: {
      value: 33,
      description: 'Fear',
    },
    stock: {
      value: 66,
      description: 'Greed',
    },
  },
  cachedAt: '2026-05-30T12:00:00Z',
};

export const getFearAndGreedIndexes = async (
  mocked: boolean = true,
): Promise<FearAndGreedIndexResponse> => {
  if (mocked) {
    return MOCK_RESPONSE;
  } else {
    const response =
      await portfolioBalanceTrackerApi.get<FearAndGreedIndexResponse>(
        '/fear-and-greed-index',
      );
    return response.data;
  }
};
