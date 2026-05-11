import { portfolioBalanceTrackerApi } from 'src/modules/portfolio/api/client.ts';
import type { DatesBalanceResponse } from 'src/modules/portfolio/types/responses/datesBalanceResponse.ts';

export const getDatesBalance = async (): Promise<DatesBalanceResponse> => {
  const response =
    await portfolioBalanceTrackerApi.get<DatesBalanceResponse>(
      '/dates-balance',
    );
  return response.data;
};
