import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import { MOCK_STOCKS } from '../data/marketSnapshot.ts';
import {
  totalBalancesSummary,
  portfolioAllocation,
  fearAndGreedIndexes,
  topAssetsByBalance,
} from '../data/portfolio.ts';
import { getHistoryDates, getBalanceAtPoint } from '../data/utils.ts';

const api = env.api.portfolioBalanceTrackerApiBaseUrl;

export const portfolioHandlers = [
  http.get(`${api}/v1/portfolio/total-balances`, () => HttpResponse.json(totalBalancesSummary)),
  http.get(`${api}/v1/portfolio/allocation`, () => HttpResponse.json(portfolioAllocation)),
  http.get(`${api}/v1/portfolio/fear-and-greed-index`, () => HttpResponse.json(fearAndGreedIndexes)),
  http.get(`${api}/v1/portfolio/top-assets`, () => HttpResponse.json(topAssetsByBalance)),
  http.get(`${api}/v1/portfolio/stock-ticker`, () => HttpResponse.json(MOCK_STOCKS)),
  http.get(`${api}/v1/portfolio/balances/history`, ({ request }) => {
    const dateRange = new URL(request.url).searchParams.get('dateRange');
    const dates = getHistoryDates(dateRange);
    const currentBalance = Number(totalBalancesSummary.data.all.balance);
    const balances = dates.map((date, index) => ({
      date,
      balance: getBalanceAtPoint(currentBalance, index, dates.length, dateRange).toFixed(2),
    }));
    const startingBalance = Number(balances[0]?.balance ?? currentBalance);

    return HttpResponse.json({
      data: {
        balances,
        percentChange: Number((((currentBalance - startingBalance) / startingBalance) * 100).toFixed(2)),
        absoluteChange: (currentBalance - startingBalance).toFixed(2),
      },
      cachedAt: totalBalancesSummary.cachedAt,
    });
  }),
];
