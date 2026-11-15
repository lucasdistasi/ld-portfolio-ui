import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { getBrokers } from '@/modules/cedears/api/getBrokers';
import { getCedearsInsights } from '@/modules/cedears/api/getCedearsInsights';
import { BalanceCardsComponent } from '@/modules/cedears/components/BalanceCardsComponent';
import { BrokersPage } from '@/modules/cedears/pages/BrokersPage';
import CedearsPage from '@/modules/cedears/pages/CedearsPage';
import { InsightsPage } from '@/modules/cedears/pages/InsightsPage';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';

const CEDEARS_API_URL = env.api.cedearsBalanceTrackerApiBaseUrl;
const BROKERS_URL = `${CEDEARS_API_URL}/v1/brokers`;
const CEDEARS_INSIGHTS_URL = `${CEDEARS_API_URL}/v1/insights/cedears`;
const BALANCE_URL = `${CEDEARS_API_URL}/v1/insights/balance`;
const GAINER_URL = `${CEDEARS_API_URL}/v1/insights/gainer`;
const BALANCES_HISTORY_URL = `${CEDEARS_API_URL}/v1/insights/balances/history`;
const TOP_CEDEARS_URL = `${CEDEARS_API_URL}/v1/insights/top-cedears`;
const INSIGHTS_BROKERS_URL = `${CEDEARS_API_URL}/v1/insights/brokers`;

function noContentResponse() {
  return new HttpResponse(null, { status: 204 });
}

function serviceUnavailable(instance: string) {
  return HttpResponse.json(
    {
      title: 'Service unavailable',
      status: 503,
      detail: `The CEDEAR service is unavailable (${instance}).`,
      instance,
      errors: [],
    },
    { status: 503 },
  );
}

describe('Cedears API fallback behavior', () => {
  it('shows the empty brokers state when the brokers endpoint returns 204', async () => {
    server.use(http.get(BROKERS_URL, noContentResponse));

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('No brokers found')).toBeInTheDocument();
  });

  it('shows a useful error when the brokers endpoint fails', async () => {
    server.use(http.get(BROKERS_URL, () => serviceUnavailable('/v1/brokers')));

    renderWithQueryClient(
      <MemoryRouter>
        <BrokersPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('Error (503)')).toBeInTheDocument();
    expect(screen.getByText('The CEDEAR service is unavailable (/v1/brokers).')).toBeInTheDocument();
  });

  it('rejects a malformed brokers response instead of treating it as a list', async () => {
    server.use(http.get(BROKERS_URL, () => HttpResponse.json({ brokers: [] })));

    await expect(getBrokers()).rejects.toThrow('Unexpected response format');
  });

  it('shows the empty CEDEAR state when the insights endpoint returns 204', async () => {
    server.use(http.get(CEDEARS_INSIGHTS_URL, noContentResponse));

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('No cedears found')).toBeInTheDocument();
  });

  it('rejects a malformed CEDEAR insights response instead of treating it as an array', async () => {
    server.use(http.get(CEDEARS_INSIGHTS_URL, () => HttpResponse.json({ items: [] })));

    await expect(getCedearsInsights()).rejects.toThrow('Unexpected response format');
  });

  it.each([404, 500])('shows balance-card errors when the summary endpoint returns %s', async (status) => {
    server.use(
      http.get(BALANCE_URL, () =>
        HttpResponse.json(
          {
            title: status === 404 ? 'Balance not found' : 'Service unavailable',
            status,
            detail: 'The balance summary could not be loaded.',
            instance: '/v1/insights/balance',
            errors: [],
          },
          { status },
        ),
      ),
    );

    renderWithQueryClient(<BalanceCardsComponent />);

    await waitFor(() => expect(screen.getAllByText('Error retrieving data')).toHaveLength(2));
  });

  it('shows no-data fallbacks when insight endpoints return 204', async () => {
    server.use(
      http.get(BALANCE_URL, () =>
        HttpResponse.json({
          balance: {
            ars: '0',
            usd: '0',
          },
          netChange24h: {
            ars: '0',
            usd: '0',
          },
          percentChange24h: {
            ars: 0,
            usd: 0,
          },
        }),
      ),
      http.get(GAINER_URL, noContentResponse),
      http.get(BALANCES_HISTORY_URL, noContentResponse),
      http.get(TOP_CEDEARS_URL, noContentResponse),
      http.get(INSIGHTS_BROKERS_URL, noContentResponse),
    );

    renderWithQueryClient(<InsightsPage />);

    await waitFor(() => {
      expect(screen.getAllByText('Not enough data')).toHaveLength(2);
      expect(screen.getAllByText('Not enough data for this time range. Try selecting a different range.')).toHaveLength(
        2,
      );
    });

    const arsGainerCard = screen
      .getByText('Top Gainer 24h (ARS)', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    const usdGainerCard = screen
      .getByText('Top Gainer 24h (USD)', { selector: '[data-slot="card-title"]' })
      .closest<HTMLElement>('[data-slot="card"]');
    expect(arsGainerCard).not.toBeNull();
    expect(usdGainerCard).not.toBeNull();
    expect(within(arsGainerCard!).getAllByText('-', { exact: true })).toHaveLength(3);
    expect(within(usdGainerCard!).getAllByText('-', { exact: true })).toHaveLength(3);
    expect(arsGainerCard).toHaveTextContent('ARS -');
    expect(usdGainerCard).toHaveTextContent('$ -');
    expect(screen.queryByText('Error retrieving data')).not.toBeInTheDocument();
  });

  it('shows section-level error fallbacks when Insights APIs fail', async () => {
    server.use(
      http.get(BALANCE_URL, () => serviceUnavailable('/v1/insights/balance')),
      http.get(GAINER_URL, () => serviceUnavailable('/v1/insights/gainer')),
      http.get(BALANCES_HISTORY_URL, () => serviceUnavailable('/v1/insights/balances/history')),
      http.get(TOP_CEDEARS_URL, () => serviceUnavailable('/v1/insights/top-cedears')),
      http.get(INSIGHTS_BROKERS_URL, () => serviceUnavailable('/v1/insights/brokers')),
    );

    renderWithQueryClient(<InsightsPage />);

    await waitFor(() => expect(screen.getAllByText('Error retrieving data')).toHaveLength(8));
    expect(screen.getByRole('heading', { name: 'CEDEARS Portfolio' })).toBeInTheDocument();
  });
});
