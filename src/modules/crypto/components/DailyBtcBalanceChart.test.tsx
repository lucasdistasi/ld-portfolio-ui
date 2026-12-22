import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { CryptoBtcDatesBalanceResponse } from '@/modules/crypto/types/responses/cryptoBtcDatesBalanceResponse';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { DailyBtcBalanceChart } from './DailyBtcBalanceChart';

vi.mock('recharts', async (importOriginal) => {
  const recharts = await importOriginal<typeof import('recharts')>();

  return {
    ...recharts,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => children,
    AreaChart: ({ data }: { data: unknown[] }) => (
      <output data-testid="btc-chart-points">{JSON.stringify(data)}</output>
    ),
  };
});

const BTC_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/btc-dates-balances`;

describe('DailyBtcBalanceChart', () => {
  it('renders BTC history from the API and requests the selected date range', async () => {
    const user = userEvent.setup();
    const requestedDateRanges: string[] = [];
    const response: CryptoBtcDatesBalanceResponse = {
      balances: [
        {
          date: '2026-12-01',
          balance: '0.2917',
        },
        {
          date: '2026-12-02',
          balance: null,
        },
        {
          date: '2026-12-03',
          balance: '0.3012',
        },
      ],
      percentageChange: 3.26,
      absoluteChange: '0.0095',
    };

    server.use(
      http.get(BTC_DATES_BALANCE_URL, ({ request }) => {
        const dateRange = new URL(request.url).searchParams.get('dateRange');
        if (dateRange) requestedDateRanges.push(dateRange);

        return HttpResponse.json(response);
      }),
    );

    renderWithQueryClient(<DailyBtcBalanceChart />);

    const chart = screen.getByRole('group', { name: 'Crypto BTC balance history' });
    expect(await within(chart).findByText('+₿0.0095')).toBeInTheDocument();
    expect(within(chart).getByText('BTC Balance - Last Week')).toBeInTheDocument();
    expect(chart).toHaveTextContent('(+3.26%)');
    expect(screen.getByTestId('btc-chart-points')).toHaveTextContent('"Dec 1, 2026"');
    expect(screen.getByTestId('btc-chart-points')).not.toHaveTextContent('"Dec 2, 2026"');
    expect(screen.getByTestId('btc-chart-points')).toHaveTextContent('"Dec 3, 2026"');
    expect(
      within(chart).queryByText('Not enough valued BTC history for this time range. Try selecting a different range.'),
    ).not.toBeInTheDocument();
    expect(requestedDateRanges[0]).toBe('ONE_WEEK');

    const rangeControls = within(chart).getByRole('group', { name: 'Crypto BTC balance history range' });
    await user.click(within(rangeControls).getByRole('button', { name: '1M' }));

    await waitFor(() => expect(requestedDateRanges).toContain('ONE_MONTH'));
    expect(chart).toHaveTextContent('BTC Balance - Last Month');
  });

  it('shows an empty state when no BTC valuations are available', async () => {
    server.use(
      http.get(BTC_DATES_BALANCE_URL, () =>
        HttpResponse.json({
          balances: [
            {
              date: '2026-12-01',
              balance: null,
            },
            {
              date: '2026-12-02',
              balance: null,
            },
          ],
          percentageChange: null,
          absoluteChange: null,
        }),
      ),
    );

    renderWithQueryClient(<DailyBtcBalanceChart />);

    expect(
      await screen.findByText('Not enough valued BTC history for this time range. Try selecting a different range.'),
    ).toBeInTheDocument();
  });

  it('shows an error state and can retry a failed history request', async () => {
    const user = userEvent.setup();
    let shouldFail = true;

    server.use(
      http.get(BTC_DATES_BALANCE_URL, () =>
        shouldFail
          ? HttpResponse.json(
              {
                title: 'Service Unavailable',
              },
              {
                status: 503,
              },
            )
          : HttpResponse.json({
              balances: [
                {
                  date: '2026-12-01',
                  balance: '0.291',
                },
                {
                  date: '2026-12-02',
                  balance: '0.292',
                },
              ],
              percentageChange: 0.34,
              absoluteChange: '0.001',
            }),
      ),
    );

    renderWithQueryClient(<DailyBtcBalanceChart />);

    expect(await screen.findByRole('alert')).toHaveTextContent('communicating with the server');

    shouldFail = false;
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(await screen.findByText('+₿0.0010')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('rejects malformed balance values instead of rendering them as chart data', async () => {
    server.use(
      http.get(BTC_DATES_BALANCE_URL, () =>
        HttpResponse.json({
          balances: [
            {
              date: '2026-12-01',
              balance: 'not-a-number',
            },
          ],
          percentageChange: null,
          absoluteChange: null,
        }),
      ),
    );

    renderWithQueryClient(<DailyBtcBalanceChart />);

    expect(await screen.findByRole('alert')).toHaveTextContent('unexpected application error');
  });
});
