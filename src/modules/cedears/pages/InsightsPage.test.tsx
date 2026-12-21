import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { InsightsPage } from './InsightsPage';

const CEDEARS_API_URL = env.api.cedearsBalanceTrackerApiBaseUrl;
const BALANCE_URL = `${CEDEARS_API_URL}/v1/insights/balance`;
const CEDEARS_CHANGES_URL = `${CEDEARS_API_URL}/v1/insights/cedears/change`;
const GAINER_URL = `${CEDEARS_API_URL}/v1/insights/gainer`;
const BALANCES_HISTORY_URL = `${CEDEARS_API_URL}/v1/insights/balances/history`;
const TOP_CEDEARS_URL = `${CEDEARS_API_URL}/v1/insights/top-cedears`;
const INSIGHTS_BROKERS_URL = `${CEDEARS_API_URL}/v1/insights/brokers`;

describe('Cedears InsightsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
    server.use(
      http.get(CEDEARS_CHANGES_URL, () =>
        HttpResponse.json([
          {
            id: 'SPY',
            percentageChange24h: {
              ars: 1.25,
              usd: -0.5,
            },
            currentPrice: {
              ars: '600.00',
              usd: '6.00',
            },
          },
        ]),
      ),
    );
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('renders insight data and requests a new balance-history range when selected', async () => {
    const user = userEvent.setup();
    const historyRequests: URL[] = [];

    server.use(
      http.get(BALANCE_URL, () =>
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
      http.get(GAINER_URL, () =>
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
      http.get(BALANCES_HISTORY_URL, ({ request }) => {
        historyRequests.push(new URL(request.url));
        return HttpResponse.json({
          balances: [
            {
              date: '2026-10-10',
              balance: {
                ars: '1000000.00',
                usd: '2500.00',
              },
            },
            {
              date: '2026-10-17',
              balance: {
                ars: '1010000.00',
                usd: '2510.00',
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
      http.get(TOP_CEDEARS_URL, () =>
        HttpResponse.json({
          ars: [
            {
              ticker: 'ARS-CEDEAR',
              balance: '100000.00',
              percentage: 65,
            },
            {
              ticker: 'Others',
              balance: '500000.00',
              percentage: 35,
            },
          ],
          usd: [
            {
              ticker: 'USD-CEDEAR',
              balance: '2000.00',
              percentage: 72,
            },
            {
              ticker: 'Others',
              balance: '9000.00',
              percentage: 28,
            },
          ],
        }),
      ),
      http.get(INSIGHTS_BROKERS_URL, () =>
        HttpResponse.json([
          {
            name: 'ARS-BROKER',
            balance: {
              ars: '75000.00',
              usd: '1500.00',
            },
            percentage: {
              ars: 75,
              usd: 55,
            },
          },
        ]),
      ),
    );

    renderWithQueryClient(<InsightsPage />);

    expect(await screen.findByText('$1.000.000,00')).toBeInTheDocument();
    expect(screen.getByText('$2,500.50')).toBeInTheDocument();
    expect(screen.getByText('+$1,234.56')).toBeInTheDocument();
    expect(screen.getByText('+$12.34')).toBeInTheDocument();
    expect(screen.getByText('+1.20%')).toBeInTheDocument();
    expect(screen.getAllByText('-0.50%').length).toBeGreaterThan(0);
    expect(await screen.findByText('ARS-GAINER')).toBeInTheDocument();
    expect(screen.getByText('USD-GAINER')).toBeInTheDocument();
    expect(screen.getByText('$ 1.500')).toBeInTheDocument();
    expect(screen.getByText('$ 99.95')).toBeInTheDocument();
    expect(screen.getByText('+$32.10')).toBeInTheDocument();
    expect(screen.getByText('+$1.50')).toBeInTheDocument();
    expect(screen.getByText('+2.20%')).toBeInTheDocument();
    expect(screen.getByText('+1.50%')).toBeInTheDocument();
    expect(screen.getByText('ARS-CEDEAR')).toBeInTheDocument();
    expect(screen.getByText('ARS-BROKER')).toBeInTheDocument();

    const ticker = await screen.findByRole('group', { name: 'CEDEAR price changes' });
    expect(ticker).toHaveTextContent('SPY');
    expect(ticker).toHaveTextContent('USD');
    expect(ticker).toHaveTextContent('$6.00');
    expect(ticker).toHaveTextContent('-0.50%');
    expect(ticker).toHaveTextContent('ARS');
    expect(ticker).toHaveTextContent('600,00');
    expect(ticker).toHaveTextContent('+1.25%');

    const cedearsDistribution = screen.getByRole('group', { name: 'CEDEARs distribution' });
    expect(within(cedearsDistribution).getByText('65.00%')).toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('$100,000.00')).toBeInTheDocument();
    const arsTickers = Array.from(cedearsDistribution.querySelectorAll('span'))
      .map((element) => element.textContent)
      .filter((ticker) => ticker === 'ARS-CEDEAR' || ticker === 'Others');
    expect(arsTickers).toEqual(['ARS-CEDEAR', 'Others']);

    await user.click(within(cedearsDistribution).getByRole('button', { name: 'USD' }));
    expect(within(cedearsDistribution).getByText('USD-CEDEAR')).toBeInTheDocument();
    expect(within(cedearsDistribution).queryByText('ARS-CEDEAR')).not.toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('72.00%')).toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('$2,000.00')).toBeInTheDocument();

    const usdTickers = Array.from(cedearsDistribution.querySelectorAll('span'))
      .map((element) => element.textContent)
      .filter((ticker) => ticker === 'USD-CEDEAR' || ticker === 'Others');
    expect(usdTickers).toEqual(['USD-CEDEAR', 'Others']);

    const brokersDistribution = screen.getByRole('group', { name: 'Brokers distribution' });
    expect(within(brokersDistribution).getByText('75.00%')).toBeInTheDocument();
    expect(within(brokersDistribution).getByText('$75,000.00')).toBeInTheDocument();
    await user.click(within(brokersDistribution).getByRole('button', { name: 'USD' }));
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

    act(() => usePrivacyMode.getState().toggle());

    expect(screen.queryByText('$1.000.000,00')).not.toBeInTheDocument();
    expect(screen.queryByText('$2,500.50')).not.toBeInTheDocument();
    expect(screen.queryByText('+$1,234.56')).not.toBeInTheDocument();
    expect(screen.queryByText('+$12.34')).not.toBeInTheDocument();
    expect(screen.getByText('+1.20%')).toBeInTheDocument();
    expect(screen.getAllByText('-0.50%').length).toBeGreaterThan(0);
    expect(screen.getByText('$ 1.500')).toBeInTheDocument();
    expect(screen.getByText('$ 99.95')).toBeInTheDocument();

    expect(within(cedearsDistribution).queryByText('$100,000.00')).not.toBeInTheDocument();
    expect(within(cedearsDistribution).getByText('72.00%')).toBeInTheDocument();
    expect(within(brokersDistribution).queryByText('$1,500.00')).not.toBeInTheDocument();
    expect(within(brokersDistribution).getByText('55.00%')).toBeInTheDocument();
    expect(arsHistoryChart).toHaveTextContent('••••••');
    expect(arsHistoryChart).not.toHaveTextContent('10.000,00');
  });

  it('shows a range-specific history error without affecting the other currency chart', async () => {
    const user = userEvent.setup();
    const historyRequests: URL[] = [];

    server.use(
      http.get(BALANCE_URL, () =>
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
      http.get(GAINER_URL, () =>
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
      http.get(BALANCES_HISTORY_URL, ({ request }) => {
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
      http.get(TOP_CEDEARS_URL, () => HttpResponse.json([])),
      http.get(INSIGHTS_BROKERS_URL, () => HttpResponse.json([])),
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
