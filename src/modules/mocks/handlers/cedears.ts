import { http, HttpResponse } from 'msw/http';
import { env } from '@/shared/config/env.ts';
import {
  balanceSummary,
  brokerDistributionByCurrency,
  brokers,
  cedearDetails,
  cedearInsights,
  createCedearBalanceHistory,
  topCedearsByCurrency,
  topGainer,
} from '../data/cedears.ts';
import { getHistoryDates } from '../data/utils.ts';

const api = env.api.cedearsBalanceTrackerApiBaseUrl;

export const cedearHandlers = [
  http.get(`${api}/cedears/:ticker`, ({ params }) => {
    const ticker = String(params.ticker);
    const detail = cedearDetails.find((cedear) => cedear.cedearInfo.ticker.toUpperCase() === ticker.toUpperCase());

    return detail
      ? HttpResponse.json(detail)
      : HttpResponse.json(
          {
            title: 'CEDEAR not found',
            status: 404,
            detail: `No portfolio data found for ${ticker}.`,
          },
          { status: 404 },
        );
  }),
  http.get(`${api}/v1/brokers`, () => HttpResponse.json(brokers)),
  http.get(`${api}/v1/insights/balance`, () => HttpResponse.json(balanceSummary)),
  http.get(`${api}/v1/insights/cedears`, () => HttpResponse.json(cedearInsights)),
  http.get(`${api}/v1/insights/brokers`, ({ request }) => {
    const currency = new URL(request.url).searchParams.get('currency');
    return HttpResponse.json(currency === 'USD' ? brokerDistributionByCurrency.USD : brokerDistributionByCurrency.ARS);
  }),
  http.get(`${api}/v1/insights/balances/history`, ({ request }) => {
    const dates = getHistoryDates(new URL(request.url).searchParams.get('dateRange'));
    return HttpResponse.json(createCedearBalanceHistory(dates));
  }),
  http.get(`${api}/v1/insights/gainer`, () => HttpResponse.json(topGainer)),
  http.get(`${api}/v1/insights/top-cedears`, ({ request }) => {
    const currency = new URL(request.url).searchParams.get('currency');
    return HttpResponse.json(currency === 'USD' ? topCedearsByCurrency.USD : topCedearsByCurrency.ARS);
  }),
];
