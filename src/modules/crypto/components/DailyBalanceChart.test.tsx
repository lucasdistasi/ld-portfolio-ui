import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { cryptoDatesBalance } from '@/modules/mocks/data/crypto';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { DailyBalanceChart } from './DailyBalanceChart';

const CRYPTO_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/dates-balances`;

describe('DailyBalanceChart', () => {
  it('renders historical balances from the API and requests the selected date range', async () => {
    const user = userEvent.setup();
    const requestedDateRanges: string[] = [];

    server.use(
      http.get(CRYPTO_DATES_BALANCE_URL, ({ request }) => {
        const dateRange = new URL(request.url).searchParams.get('dateRange');
        if (dateRange) requestedDateRanges.push(dateRange);

        return HttpResponse.json(cryptoDatesBalance);
      }),
    );

    renderWithQueryClient(<DailyBalanceChart />);

    const chart = screen.getByRole('group', { name: 'Crypto USD balance history' });
    expect(await within(chart).findByText('Daily Balance - Last Week')).toBeInTheDocument();
    await waitFor(() => {
      expect(chart).toHaveTextContent('-$2,300.00');
      expect(chart).toHaveTextContent('-11.22%');
    });
    expect(requestedDateRanges[0]).toBe('ONE_WEEK');

    const rangeControls = within(chart).getByRole('group', { name: 'Crypto USD balance history range' });
    await user.click(within(rangeControls).getByRole('button', { name: '1M' }));

    await waitFor(() => expect(requestedDateRanges).toContain('ONE_MONTH'));
    expect(chart).toHaveTextContent('Daily Balance - Last Month');
  });

  it('shows an empty state when the API has no historical data', async () => {
    server.use(
      http.get(CRYPTO_DATES_BALANCE_URL, () =>
        HttpResponse.json({
          balances: [],
          percentageChange: 0,
          absoluteChange: '0.00',
        }),
      ),
    );

    renderWithQueryClient(<DailyBalanceChart />);

    expect(
      await screen.findByText('Not enough data for this time range. Try selecting a different range.'),
    ).toBeInTheDocument();
  });

  it('shows an error state when the history request fails', async () => {
    server.use(
      http.get(CRYPTO_DATES_BALANCE_URL, () => HttpResponse.json({ title: 'Service Unavailable' }, { status: 503 })),
    );

    renderWithQueryClient(<DailyBalanceChart />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Error retrieving data');
  });
});
