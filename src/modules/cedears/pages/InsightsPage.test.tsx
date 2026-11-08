import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { InsightsPage } from './InsightsPage';

const CEDEARS_API_URL = env.api.cedearsBalanceTrackerApiBaseUrl;

describe('Cedears InsightsPage', () => {
  it('renders insight data and requests a new balance-history range when selected', async () => {
    const user = userEvent.setup();
    const historyRequests: URL[] = [];
    const topCedearCurrencies: string[] = [];
    const brokerCurrencies: string[] = [];

    server.use(
      http.get(`${CEDEARS_API_URL}/v1/insights/balance`, () =>
        HttpResponse.json({
          balance: { ars: '1000000.00', usd: '2500.50' },
          netChange24h: { ars: '1234.56', usd: '12.34' },
          percentChange24h: { ars: 1.2, usd: -0.5 },
        }),
      ),
      http.get(`${CEDEARS_API_URL}/v1/insights/gainer`, () =>
        HttpResponse.json({
          arsGainer: {
            ticker: 'ARS-GAINER',
            price: '1500',
            percentageLastDayChange: '2.2',
            netLastDayChange: '32.1',
          },
          usdGainer: {
            ticker: 'USD-GAINER',
            price: '99.95',
            percentageLastDayChange: '1.5',
            netLastDayChange: '1.5',
          },
        }),
      ),
      http.get(`${CEDEARS_API_URL}/v1/insights/balances/history`, ({ request }) => {
        historyRequests.push(new URL(request.url));
        return HttpResponse.json({
          balances: [
            { date: '2026-10-10', balance: { ars: '1000000.00', usd: '2500.00' } },
            { date: '2026-10-17', balance: { ars: '1010000.00', usd: '2510.00' } },
          ],
          change: { arsChange: 1.0, usdChange: 0.4 },
          priceDifference: { arsDifference: '10000.00', usdDifference: '10.00' },
        });
      }),
      http.get(`${CEDEARS_API_URL}/v1/insights/top-cedears`, ({ request }) => {
        const currency = new URL(request.url).searchParams.get('currency') ?? '';
        topCedearCurrencies.push(currency);
        return HttpResponse.json([
          {
            ticker: currency === 'USD' ? 'USD-CEDEAR' : 'ARS-CEDEAR',
            balance: currency === 'USD' ? '2000.00' : '100000.00',
            percentage: currency === 'USD' ? 72 : 65,
          },
        ]);
      }),
      http.get(`${CEDEARS_API_URL}/v1/insights/brokers`, ({ request }) => {
        const currency = new URL(request.url).searchParams.get('currency') ?? '';
        brokerCurrencies.push(currency);
        return HttpResponse.json([
          {
            name: currency === 'USD' ? 'USD-BROKER' : 'ARS-BROKER',
            balance: currency === 'USD' ? '1500.00' : '75000.00',
            percentage: currency === 'USD' ? 55 : 75,
          },
        ]);
      }),
    );

    renderWithQueryClient(<InsightsPage />);

    expect(await screen.findByText('$1.000.000,00')).toBeInTheDocument();
    expect(screen.getByText('$2,500.50')).toBeInTheDocument();
    expect(screen.getByText('+$1,234.56')).toBeInTheDocument();
    expect(screen.getByText('+$12.34')).toBeInTheDocument();
    expect(screen.getByText('+1.20%')).toBeInTheDocument();
    expect(screen.getByText('-0.50%')).toBeInTheDocument();
    expect(await screen.findByText('ARS-GAINER')).toBeInTheDocument();
    expect(screen.getByText('USD-GAINER')).toBeInTheDocument();
    expect(screen.getByText('ARS 1.500')).toBeInTheDocument();
    expect(screen.getByText('$ 99.95')).toBeInTheDocument();
    expect(screen.getByText('+$32.10')).toBeInTheDocument();
    expect(screen.getByText('+$1.50')).toBeInTheDocument();
    expect(screen.getByText('+2.20%')).toBeInTheDocument();
    expect(screen.getByText('+1.50%')).toBeInTheDocument();
    expect(screen.getByText('ARS-CEDEAR')).toBeInTheDocument();
    expect(screen.getByText('ARS-BROKER')).toBeInTheDocument();
    await waitFor(() => {
      expect(topCedearCurrencies).toEqual(expect.arrayContaining(['ARS', 'USD']));
      expect(brokerCurrencies).toEqual(expect.arrayContaining(['ARS', 'USD']));
    });

    const cedearsDistribution = screen.getByRole('group', { name: 'CEDEARs distribution' });
    expect(within(cedearsDistribution).getByText('65.00%')).toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('$100,000.00')).toBeInTheDocument();
    await user.click(within(cedearsDistribution).getByRole('button', { name: 'USD' }));
    expect(within(cedearsDistribution).getByText('USD-CEDEAR')).toBeInTheDocument();
    expect(within(cedearsDistribution).queryByText('ARS-CEDEAR')).not.toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('72.00%')).toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('$2,000.00')).toBeInTheDocument();

    const brokersDistribution = screen.getByRole('group', { name: 'Brokers distribution' });
    expect(within(brokersDistribution).getByText('75.00%')).toBeInTheDocument();
    expect(within(brokersDistribution).getByText('$75,000.00')).toBeInTheDocument();
    await user.click(within(brokersDistribution).getByRole('button', { name: 'USD' }));
    expect(within(brokersDistribution).getByText('USD-BROKER')).toBeInTheDocument();
    expect(within(brokersDistribution).queryByText('ARS-BROKER')).not.toBeInTheDocument();
    expect(within(brokersDistribution).getByText('55.00%')).toBeInTheDocument();
    expect(within(brokersDistribution).getByText('$1,500.00')).toBeInTheDocument();

    const arsHistoryChart = screen.getByRole('group', { name: 'ARS balance history' });
    await user.click(within(arsHistoryChart).getByRole('button', { name: '1M' }));
    await waitFor(() => {
      expect(historyRequests.some((url) => url.searchParams.get('dateRange') === 'ONE_MONTH')).toBe(true);
    });
    expect(historyRequests[0]?.searchParams.get('dateRange')).toBe('ONE_WEEK');
    expect(historyRequests.some((url) => url.searchParams.get('dateRange') === 'ONE_WEEK')).toBe(true);

    const usdHistoryChart = screen.getByRole('group', { name: 'USD balance history' });
    await user.click(within(usdHistoryChart).getByRole('button', { name: '3M' }));
    expect(await within(usdHistoryChart).findByText('USD Balance — Last 3 Months')).toBeInTheDocument();
    await waitFor(() => {
      expect(historyRequests.some((url) => url.searchParams.get('dateRange') === 'THREE_MONTHS')).toBe(true);
    });
    expect(within(arsHistoryChart).getByText('ARS Balance — Last Month')).toBeInTheDocument();
  });

  it('shows a range-specific history error without affecting the other currency chart', async () => {
    const user = userEvent.setup();
    const historyRequests: URL[] = [];

    server.use(
      http.get(`${CEDEARS_API_URL}/v1/insights/balance`, () =>
        HttpResponse.json({
          balance: {
            ars: '1000000.00',
            usd: '2500.50',
          },
          netChange24h: {
            ars: '1234.56',
            usd: '12.34',
          },
          percentChange24h: {
            ars: 1.2,
            usd: -0.5,
          },
        }),
      ),
      http.get(`${CEDEARS_API_URL}/v1/insights/gainer`, () =>
        HttpResponse.json({
          arsGainer: {
            ticker: 'ARS-GAINER',
            price: '1500',
            percentageLastDayChange: '2.2',
            netLastDayChange: '32.1',
          },
          usdGainer: {
            ticker: 'USD-GAINER',
            price: '99.95',
            percentageLastDayChange: '1.5',
            netLastDayChange: '1.5',
          },
        }),
      ),
      http.get(`${CEDEARS_API_URL}/v1/insights/balances/history`, ({ request }) => {
        const url = new URL(request.url);
        historyRequests.push(url);

        if (url.searchParams.get('dateRange') === 'ONE_MONTH') {
          return HttpResponse.json(
            {
              title: 'Service unavailable',
              status: 503,
              detail: 'Balance history is unavailable for this range.',
              instance: '/v1/insights/balances/history',
              errors: [],
            },
            { status: 503 },
          );
        }

        return HttpResponse.json({
          balances: [
            {
              date: '2026-10-10',
              balance: {
                ars: '1000000.00',
                usd: '2500.00',
              },
            },
          ],
          change: {
            arsChange: 1.0,
            usdChange: 0.4,
          },
          priceDifference: {
            arsDifference: '10000.00',
            usdDifference: '10.00',
          },
        });
      }),
      http.get(`${CEDEARS_API_URL}/v1/insights/top-cedears`, () => HttpResponse.json([])),
      http.get(`${CEDEARS_API_URL}/v1/insights/brokers`, () => HttpResponse.json([])),
    );

    renderWithQueryClient(<InsightsPage />);

    expect(await screen.findByText('ARS Balance — Last Week')).toBeInTheDocument();
    expect(screen.getByText('USD Balance — Last Week')).toBeInTheDocument();

    const arsHistoryChart = screen.getByRole('group', { name: 'ARS balance history' });
    await user.click(within(arsHistoryChart).getByRole('button', { name: '1M' }));

    expect(await screen.findByText('Error retrieving data')).toBeInTheDocument();
    expect(screen.getAllByText('Error retrieving data')).toHaveLength(1);
    expect(screen.getByText('ARS Balance — Last Month')).toBeInTheDocument();
    expect(screen.getByText('USD Balance — Last Week')).toBeInTheDocument();
    expect(historyRequests.some((url) => url.searchParams.get('dateRange') === 'ONE_MONTH')).toBe(true);
  });
});
