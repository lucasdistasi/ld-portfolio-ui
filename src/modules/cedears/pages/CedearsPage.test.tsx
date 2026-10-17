import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import CedearsPage from './CedearsPage';

const CEDEARS_INSIGHTS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/insights/cedears`;

function cedear(ticker: string) {
  return {
    ticker,
    quantity: 2,
    percentage: 50,
    balance: { ars: '1200.00', usd: '12.00' },
    currentPrice: { ars: '600.00', usd: '6.00' },
    lastDayPercentageChange: { ars: 1.25, usd: -0.5 },
    ratio: 20,
  };
}

async function selectOptionWithKeyboard(user: ReturnType<typeof userEvent.setup>, label: string, option: string) {
  const combobox = screen.getByRole('combobox', { name: label });
  combobox.focus();
  await user.keyboard('{ArrowDown}');
  await user.keyboard(option);
  await user.keyboard('{Enter}');
}

describe('CedearsPage', () => {
  it('loads the selected currency data and filters rows by ticker', async () => {
    const user = userEvent.setup();
    const requests: URL[] = [];

    server.use(
      http.get(CEDEARS_INSIGHTS_URL, ({ request }) => {
        const url = new URL(request.url);
        requests.push(url);
        return HttpResponse.json(url.searchParams.get('currency') === 'USD' ? [cedear('QQQ')] : [cedear('SPY')]);
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    await selectOptionWithKeyboard(user, 'Currency', 'USD');

    expect(await screen.findByRole('cell', { name: 'QQQ' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'SPY' })).not.toBeInTheDocument();
    expect(requests.map((url) => url.searchParams.get('currency'))).toContain('ARS');
    expect(requests.map((url) => url.searchParams.get('currency'))).toContain('USD');

    await user.type(screen.getByRole('textbox', { name: 'Search CEDEARs by ticker' }), 'qq');
    expect(screen.getByRole('cell', { name: 'QQQ' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'SPY' })).not.toBeInTheDocument();

    const search = screen.getByRole('textbox', { name: 'Search CEDEARs by ticker' });
    await user.clear(search);
    await user.type(search, 'no-match');
    expect(screen.getByText('No cedears match your search')).toBeInTheDocument();

    await user.clear(search);
    expect(screen.queryByText('No cedears match your search')).not.toBeInTheDocument();
  });

  it('renders the empty state when the selected currency has no CEDEARs', async () => {
    server.use(http.get(CEDEARS_INSIGHTS_URL, () => HttpResponse.json([])));

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('No cedears found')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('renders the API error state when CEDEAR data cannot be loaded', async () => {
    server.use(
      http.get(CEDEARS_INSIGHTS_URL, () =>
        HttpResponse.json(
          {
            title: 'Service unavailable',
            status: 503,
            detail: 'The CEDEAR service is temporarily unavailable.',
            instance: '/v1/insights/cedears',
            errors: [],
          },
          { status: 503 },
        ),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    await waitFor(() => expect(screen.getByText('Error (503)')).toBeInTheDocument());
    expect(screen.getByText('The CEDEAR service is temporarily unavailable.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
