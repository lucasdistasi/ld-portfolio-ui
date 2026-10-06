import { portfolioBalanceTrackerApi } from './client.ts';
import type { PortfolioAllocationResponse } from '../types/responses/portfolioAllocationResponse.ts';

export const getPortfolioAllocation = async (): Promise<PortfolioAllocationResponse> => {
  const response = await portfolioBalanceTrackerApi.get<PortfolioAllocationResponse>('/v1/portfolio/allocation');
  return response.data;
};
