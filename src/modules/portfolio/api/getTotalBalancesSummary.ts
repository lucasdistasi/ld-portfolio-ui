import { portfolioBalanceTrackerApi } from 'src/modules/portfolio/api/client.ts';
import type { TotalBalancesResponse } from '../types/responses/totalBalancesSummaryResponse.ts';

export const getTotalBalancesSummary =
  async (): Promise<TotalBalancesResponse> => {
    const response =
      await portfolioBalanceTrackerApi.get<TotalBalancesResponse>(
        '/total-balances',
      );
    return response.data;
  };
