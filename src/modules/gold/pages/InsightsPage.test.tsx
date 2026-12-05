import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { InsightsPage } from './InsightsPage';

const AURUM_API_URL = env.api.aurumBalanceTrackerApiBaseUrl;
const GOLD_API_URL = env.api.goldServiceApiBaseUrl;
const TOTAL_BALANCE_URL = `${AURUM_API_URL}/v1/total-balance`;
const BALANCE_BY_TYPE_URL = `${AURUM_API_URL}/v1/insights/balance-by-type`;
const BALANCE_HISTORY_URL = `${AURUM_API_URL}/v1/balances/history`;
const TROY_OUNCE_URL = `${GOLD_API_URL}/v1/gold/troy-ounce`;

beforeEach(() => {
  localStorage.removeItem('privacy-mode');
  localStorage.removeItem('balances-hidden');
  act(() => usePrivacyMode.setState({ isHidden: false }));
});

afterEach(() => {
  localStorage.removeItem('privacy-mode');
  localStorage.removeItem('balances-hidden');
  act(() => usePrivacyMode.setState({ isHidden: false }));
});

function serviceUnavailable(instance: string) {
  return HttpResponse.json(
    {
      title: 'Service unavailable',
      status: 503,
      detail: `The gold service is unavailable (${instance}).`,
      instance,
      errors: [],
    },
    { status: 503 },
  );
}

describe('Gold InsightsPage', () => {
  it('renders balance, market price, history, allocation, and requests the selected history range', async () => {
    const user = userEvent.setup();
    const historyRequests: URL[] = [];

    server.use(
      http.get(TOTAL_BALANCE_URL, () =>
        HttpResponse.json({ balance: '100000.00', netChange24h: '12.50', percentChange24h: 1.25 }),
      ),
      http.get(TROY_OUNCE_URL, () => HttpResponse.json({ price: 3000.5, netChange: 10, percentageChange: 0.33 })),
      http.get(BALANCE_BY_TYPE_URL, () =>
        HttpResponse.json({
          totalBalance: '100000.00',
          barsBalance: '70000.00',
          barsPercentage: '70.00',
          coinsBalance: '30000.00',
          coinsPercentage: '30.00',
        }),
      ),
      http.get(BALANCE_HISTORY_URL, ({ request }) => {
        const url = new URL(request.url);
        historyRequests.push(url);
        return HttpResponse.json({
          balances: [
            {
              date: '2026-11-01',
              balance: '90000.00',
            },
            {
              date: '2026-11-07',
              balance: '100000.00',
            },
          ],
          percentageChange: 11.11,
          absoluteChange: '10000.00',
        });
      }),
    );

    renderWithQueryClient(<InsightsPage />);

    expect(await screen.findByRole('heading', { name: 'Gold Portfolio' })).toBeInTheDocument();

    const balanceCard = screen
      .getByText('Total Balance', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    const ounceCard = screen
      .getByText('24k Gold — Troy Ounce', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');

    expect(balanceCard).not.toBeNull();
    expect(ounceCard).not.toBeNull();
    expect(await within(balanceCard!).findByText('$100,000.00')).toBeInTheDocument();
    expect(await within(ounceCard!).findByText('$3,000.50')).toBeInTheDocument();
    expect(screen.getByText('Gold Allocation')).toBeInTheDocument();
    expect(screen.getByText('70%')).toBeInTheDocument();
    expect(screen.getByText('30%')).toBeInTheDocument();
    expect(screen.getByText('Balance — Last Week', { selector: '[data-slot="card-title"]' })).toBeInTheDocument();
    expect(historyRequests[0]?.searchParams.get('dateRange')).toBe('ONE_WEEK');

    await user.click(screen.getByRole('button', { name: '1M' }));
    await waitFor(() => expect(historyRequests.at(-1)?.searchParams.get('dateRange')).toBe('ONE_MONTH'));

    const historyTitle = screen.getByText('Balance — Last Month', { selector: '[data-slot="card-title"]' });
    expect(historyTitle).toBeInTheDocument();
    expect(historyTitle.closest('[data-slot="card-header"]')).toHaveTextContent('+$10,000.00');

    await user.click(screen.getByRole('combobox', { name: 'Balance history range' }));
    await user.click(await screen.findByRole('option', { name: 'Balance — Last Year' }));
    await waitFor(() => expect(historyRequests.at(-1)?.searchParams.get('dateRange')).toBe('ONE_YEAR'));
  });

  it('masks private gold amounts while preserving percentages and public market prices', async () => {
    server.use(
      http.get(TOTAL_BALANCE_URL, () =>
        HttpResponse.json({ balance: '100000.00', netChange24h: '12.50', percentChange24h: 1.25 }),
      ),
      http.get(TROY_OUNCE_URL, () => HttpResponse.json({ price: 3000.5, netChange: 10, percentageChange: 0.33 })),
      http.get(BALANCE_BY_TYPE_URL, () =>
        HttpResponse.json({
          totalBalance: '100000.00',
          barsBalance: '70000.00',
          barsPercentage: '70.00',
          coinsBalance: '30000.00',
          coinsPercentage: '30.00',
        }),
      ),
      http.get(BALANCE_HISTORY_URL, () =>
        HttpResponse.json({
          balances: [
            { date: '2026-11-01', balance: '90000.00' },
            { date: '2026-11-07', balance: '100000.00' },
          ],
          percentageChange: 11.11,
          absoluteChange: '10000.00',
        }),
      ),
    );
    usePrivacyMode.getState().toggle();

    renderWithQueryClient(<InsightsPage />);

    const balanceCard = screen
      .getByText('Total Balance', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    expect(balanceCard).not.toBeNull();
    expect(await within(balanceCard!).findAllByText('••••••')).toHaveLength(2);
    expect(balanceCard).not.toHaveTextContent('$100,000.00');
    expect(balanceCard).not.toHaveTextContent('$12.50');
    expect(balanceCard).toHaveTextContent('1.25%');

    const ounceCard = screen
      .getByText('24k Gold — Troy Ounce', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    expect(ounceCard).not.toBeNull();
    expect(await within(ounceCard!).findByText('$3,000.50')).toBeInTheDocument();

    const historyCard = screen
      .getByText('Balance — Last Week', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    expect(historyCard).not.toBeNull();

    const historyHeader = historyCard!.querySelector<HTMLElement>('[data-slot="card-header"]');
    expect(historyHeader).not.toBeNull();
    expect(await within(historyHeader!).findByText('••••••')).toBeInTheDocument();
    expect(historyCard).not.toHaveTextContent('$10,000.00');
    expect(historyCard).toHaveTextContent('11.11%');

    const allocationCard = screen
      .getByText('Gold Allocation', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    expect(allocationCard).not.toBeNull();
    expect(await within(allocationCard!).findByText('70%')).toBeInTheDocument();
    expect(allocationCard).not.toHaveTextContent('$100,000.00');
    expect(allocationCard).not.toHaveTextContent('$70,000.00');
    expect(allocationCard).not.toHaveTextContent('$30,000.00');
    expect(allocationCard).toHaveTextContent('70%');
    expect(allocationCard).toHaveTextContent('30%');
  });

  it('shows the no-data fallbacks when history and allocation return 204', async () => {
    server.use(
      http.get(TOTAL_BALANCE_URL, () =>
        HttpResponse.json({ balance: '0.00', netChange24h: '0.00', percentChange24h: 0 }),
      ),
      http.get(TROY_OUNCE_URL, () => HttpResponse.json({ price: 0, netChange: 0, percentageChange: 0 })),
      http.get(BALANCE_BY_TYPE_URL, () => new HttpResponse(null, { status: 204 })),
      http.get(BALANCE_HISTORY_URL, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithQueryClient(<InsightsPage />);

    expect(
      await screen.findByText('Not enough data for this time range. Try selecting a different range.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Not enough data')).toBeInTheDocument();
    expect(screen.queryByText('Error retrieving data')).not.toBeInTheDocument();
  });

  it('shows section-level errors when insight endpoints fail', async () => {
    server.use(
      http.get(TOTAL_BALANCE_URL, () => serviceUnavailable('/v1/total-balance')),
      http.get(TROY_OUNCE_URL, () => serviceUnavailable('/v1/gold/troy-ounce')),
      http.get(BALANCE_BY_TYPE_URL, () => serviceUnavailable('/v1/insights/balance-by-type')),
      http.get(BALANCE_HISTORY_URL, () => serviceUnavailable('/v1/balances/history')),
    );

    renderWithQueryClient(<InsightsPage />);

    await waitFor(() => expect(screen.getAllByText('Error retrieving data')).toHaveLength(4));
    expect(screen.getByRole('heading', { name: 'Gold Portfolio' })).toBeInTheDocument();

    const ounceCard = screen
      .getByText('24k Gold — Troy Ounce', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    expect(ounceCard).not.toBeNull();
    expect(within(ounceCard!).getByText('Error retrieving data')).toBeInTheDocument();
  });
});
