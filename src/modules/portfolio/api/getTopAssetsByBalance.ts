import { portfolioBalanceTrackerApi } from './client.ts';
import type { TopAssetsByBalanceResponse } from '../types/responses/topAssetsByBalanceResponse.ts';

const MOCK_RESPONSE: TopAssetsByBalanceResponse = {
  data: [
    { ticker: 'BTC', balance: 15000, allocation: 35 },
    { ticker: 'SPY', balance: 10000, allocation: 24 },
    { ticker: 'ETH', balance: 8000, allocation: 19 },
    { ticker: 'AAPL', balance: 5000, allocation: 12 },
    { ticker: 'MELI', balance: 4000, allocation: 10 },
  ],
  cachedAt: new Date().toISOString(),
};

export const getTopAssetsByBalance = async (
  mocked: boolean = true,
): Promise<TopAssetsByBalanceResponse> => {
  if (mocked) {
    return MOCK_RESPONSE;
  } else {
    const response =
      await portfolioBalanceTrackerApi.get<TopAssetsByBalanceResponse>(
        '/top-assets',
      );
    return response.data;
  }
};
