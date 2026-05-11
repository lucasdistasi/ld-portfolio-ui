import { portfolioBalanceTrackerApi } from 'src/modules/portfolio/api/client.ts';
import type { PortfolioAllocationResponse } from '../types/responses/portfolioAllocationResponse.ts';

export const getPortfolioAllocation =
  async (): Promise<PortfolioAllocationResponse> => {
    const response =
      await portfolioBalanceTrackerApi.get<PortfolioAllocationResponse>(
        '/allocation',
      );
    return response.data;
  };
