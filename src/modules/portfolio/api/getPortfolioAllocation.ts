import { portfolioBalanceTrackerApi } from './client.ts';
import type { PortfolioAllocationResponse } from '../types/responses/portfolioAllocationResponse.ts';

const MOCK_RESPONSE: PortfolioAllocationResponse = {
  data: {
    gold: 20,
    cedears: 36,
    crypto: 44,
  },
  cachedAt: new Date().toISOString(),
};

export const getPortfolioAllocation = async (
  mocked: boolean = true,
): Promise<PortfolioAllocationResponse> => {
  if (mocked) {
    return MOCK_RESPONSE;
  } else {
    const response =
      await portfolioBalanceTrackerApi.get<PortfolioAllocationResponse>(
        '/allocation',
      );
    return response.data;
  }
};
