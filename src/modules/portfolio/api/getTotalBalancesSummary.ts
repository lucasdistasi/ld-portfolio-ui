import { portfolioBalanceTrackerApi } from './client.ts';
import type { TotalBalancesResponse } from '../types/responses/totalBalancesSummaryResponse.ts';

const MOCK_RESPONSE: TotalBalancesResponse = {
  data: {
    all: {
      balance: 42350.75,
      netChange24h: 968.12,
      percentChange24h: 2.34,
    },
    crypto: {
      balance: 18200.4,
      netChange24h: -206.5,
      percentChange24h: -1.23,
    },
    cedears: {
      balance: 15800.0,
      netChange24h: 136.46,
      percentChange24h: 0.87,
    },
    gold: {
      balance: 8350.35,
      netChange24h: 259.2,
      percentChange24h: 3.21,
    },
  },
  cachedAt: '2026-05-30T12:00:00Z',
};

export const getTotalBalancesSummary = async (
  mocked: boolean = true,
): Promise<TotalBalancesResponse> => {
  if (mocked) {
    return MOCK_RESPONSE;
  } else {
    const response =
      await portfolioBalanceTrackerApi.get<TotalBalancesResponse>(
        '/total-balances',
      );
    return response.data;
  }
};
