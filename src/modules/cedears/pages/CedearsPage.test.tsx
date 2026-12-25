import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { http, HttpResponse, delay } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { selectOptionWithKeyboard } from '@/test/selectOptionWithKeyboard';
import { server } from '@/test/server';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import CedearsPage from './CedearsPage';

const CEDEARS_INSIGHTS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/insights/cedears`;
const BROKERS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/brokers`;
const TRANSACTIONS_URL = `${env.api.cedearsBalanceTrackerApiBaseUrl}/v1/transactions`;

function cedear(ticker: string) {
  return {
    ticker,
    quantity: 2,
    percentage: {
      ars: 50,
      usd: 60,
    },
    balance: {
      ars: '1200.00',
      usd: '12.00',
    },
    currentPrice: {
      ars: '600.00',
      usd: '6.00',
    },
    lastDayPercentageChange: {
      ars: 1.25,
      usd: -0.5,
    },
    ratio: 20,
    historicalSummary: {
      averageBuySellPrice: {
        averageBuyPrice: {
          ars: '500.00',
          usd: '5.00',
        },
        averageSellPrice: {
          ars: '700.00',
          usd: '7.77',
        },
      },
      historicalPnl: {
        ars: {
          realizedNet: '100.00',
          realizedPct: '10.00',
          unrealizedNet: '50.00',
          unrealizedPct: '5.00',
        },
        usd: {
          realizedNet: '10.10',
          realizedPct: '1.50',
          unrealizedNet: '11.11',
          unrealizedPct: '2.50',
        },
      },
    },
  };
}

describe('CedearsPage', () => {
  beforeEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  afterEach(() => {
    localStorage.removeItem('privacy-mode');
    act(() => usePrivacyMode.setState({ isHidden: false }));
  });

  it('shows a loading skeleton before CEDEAR data arrives', async () => {
    server.use(
      http.get(CEDEARS_INSIGHTS_URL, async () => {
        await delay(50);
        return HttpResponse.json([cedear('SPY')]);
      }),
    );

    const { container } = renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    expect(container.querySelector('.animate-pulse')).not.toBeNull();
    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    expect(container.querySelector('.animate-pulse')).toBeNull();
  });

  it('displays ARS values by default and switches to USD display on toggle', async () => {
    const user = userEvent.setup();

    server.use(http.get(CEDEARS_INSIGHTS_URL, () => HttpResponse.json([cedear('SPY')])));

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    const arsRow = screen.getByRole('cell', { name: 'SPY' }).closest('tr');
    expect(arsRow).not.toBeNull();
    expect(within(arsRow!).getByText('50.0%')).toBeInTheDocument();
    expect(within(arsRow!).getByText('2')).toBeInTheDocument();
    expect(within(arsRow!).getByText('20:1')).toBeInTheDocument();
    expect(within(arsRow!).getByText('$500,00')).toBeInTheDocument();
    expect(within(arsRow!).getByText('$700,00')).toBeInTheDocument();
    expect(within(arsRow!).getByText('$100,00')).toBeInTheDocument();
    expect(within(arsRow!).getByText('+10,00%')).toBeInTheDocument();
    expect(within(arsRow!).getByText('$50,00')).toBeInTheDocument();
    expect(within(arsRow!).getByText('+5,00%')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'USD' }));

    expect(screen.getByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    const usdRow = screen.getByRole('cell', { name: 'SPY' }).closest('tr');
    expect(usdRow).not.toBeNull();
    expect(within(usdRow!).getByText('60.0%')).toBeInTheDocument();
    expect(within(usdRow!).getByText('$12.00')).toBeInTheDocument();
    expect(within(usdRow!).getByText('$6.00')).toBeInTheDocument();
    expect(within(usdRow!).getByText('-0.50%')).toBeInTheDocument();
    expect(within(usdRow!).getByText('$5.00')).toBeInTheDocument();
    expect(within(usdRow!).getByText('$7.77')).toBeInTheDocument();
    expect(within(usdRow!).getByText('$10.10')).toBeInTheDocument();
    expect(within(usdRow!).getByText('+1.50%')).toBeInTheDocument();
    expect(within(usdRow!).getByText('$11.11')).toBeInTheDocument();
    expect(within(usdRow!).getByText('+2.50%')).toBeInTheDocument();

    await user.type(screen.getByRole('textbox', { name: 'Search CEDEARs by ticker' }), 'sp');
    expect(screen.getByRole('cell', { name: 'SPY' })).toBeInTheDocument();

    const search = screen.getByRole('textbox', { name: 'Search CEDEARs by ticker' });
    await user.clear(search);
    await user.type(search, 'no-match');
    expect(screen.getByText('No cedears match your search')).toBeInTheDocument();

    await user.clear(search);
    expect(screen.queryByText('No cedears match your search')).not.toBeInTheDocument();

    act(() => usePrivacyMode.getState().toggle());

    const privateUsdRow = screen.getByRole('cell', { name: 'SPY' }).closest('tr');
    expect(privateUsdRow).not.toBeNull();
    expect(within(privateUsdRow!).getAllByText('••••••')).toHaveLength(4);
    expect(within(privateUsdRow!).queryByText('$12.00')).not.toBeInTheDocument();
    expect(within(privateUsdRow!).queryByText('$10.10')).not.toBeInTheDocument();
    expect(within(privateUsdRow!).queryByText('$11.11')).not.toBeInTheDocument();
    expect(within(privateUsdRow!).getByText('$6.00')).toBeInTheDocument();
    expect(within(privateUsdRow!).getByText('$5.00')).toBeInTheDocument();
    expect(within(privateUsdRow!).getByText('$7.77')).toBeInTheDocument();
    expect(within(privateUsdRow!).getByText('+1.50%')).toBeInTheDocument();
    expect(within(privateUsdRow!).getByText('+2.50%')).toBeInTheDocument();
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

  it('renders placeholders when a CEDEAR has no historical summary', async () => {
    server.use(
      http.get(CEDEARS_INSIGHTS_URL, () =>
        HttpResponse.json([
          {
            ...cedear('SPY'),
            historicalSummary: null,
          },
        ]),
      ),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    const row = (await screen.findByRole('cell', { name: 'SPY' })).closest('tr');
    expect(row).not.toBeNull();
    expect(within(row!).getAllByText('-')).toHaveLength(6);
  });

  it('displays negative historical PnL as a loss', async () => {
    const loss = cedear('SPY');
    loss.historicalSummary.historicalPnl.ars.realizedNet = '-100.00';
    loss.historicalSummary.historicalPnl.ars.realizedPct = '-10.00';

    server.use(http.get(CEDEARS_INSIGHTS_URL, () => HttpResponse.json([loss])));

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    const row = (await screen.findByRole('cell', { name: 'SPY' })).closest('tr');
    expect(row).not.toBeNull();
    expect(within(row!).getByText('$-100,00')).toHaveClass('text-red-400');
    expect(within(row!).getByText('-10,00%')).toBeInTheDocument();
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

  it('submits a transaction from the dashboard and refreshes its CEDEAR list', async () => {
    const user = userEvent.setup();
    const insightRequests: URL[] = [];
    let transactionPayload: unknown;
    let transactionSubmitted = false;

    server.use(
      http.get(CEDEARS_INSIGHTS_URL, ({ request }) => {
        insightRequests.push(new URL(request.url));
        return HttpResponse.json([cedear(transactionSubmitted ? 'AAPL' : 'SPY')]);
      }),
      http.get(BROKERS_URL, () =>
        HttpResponse.json([
          {
            id: 'broker-1',
            name: 'IOL',
            canEdit: true,
            canDelete: true,
          },
        ]),
      ),
      http.post(TRANSACTIONS_URL, async ({ request }) => {
        transactionPayload = await request.json();
        transactionSubmitted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    renderWithQueryClient(
      <MemoryRouter>
        <CedearsPage />
      </MemoryRouter>,
    );

    expect(await screen.findByRole('cell', { name: 'SPY' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add Cedear Transaction' }));

    const dialog = screen.getByRole('dialog', { name: 'Add Cedear Transaction' });
    await selectOptionWithKeyboard(user, 'Broker', 'IOL');
    await selectOptionWithKeyboard(user, 'Transaction type', 'BUY');
    await user.type(within(dialog).getByRole('textbox', { name: 'Ticker' }), 'AAPL');
    await user.type(within(dialog).getByRole('textbox', { name: 'Quantity' }), '4');
    await user.type(within(dialog).getByRole('textbox', { name: 'Subtotal' }), '100.25');
    await user.click(within(dialog).getByRole('button', { name: 'Add tax' }));
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 name' }), 'Commission');
    await user.type(within(dialog).getByRole('textbox', { name: 'Tax 1 amount' }), '2.50');
    fireEvent.change(within(dialog).getByLabelText('Date'), {
      target: { value: '2026-01-15T12:00' },
    });
    await user.click(within(dialog).getByRole('button', { name: 'Add Transaction' }));

    await waitFor(() =>
      expect(transactionPayload).toEqual({
        ticker: 'AAPL',
        quantity: 4,
        type: 'BUY',
        subtotal: 100.25,
        taxes: {
          Commission: 2.5,
        },
        brokerId: 'broker-1',
        date: '2026-01-15T12:00',
      }),
    );
    expect(await screen.findByRole('cell', { name: 'AAPL' })).toBeInTheDocument();
    expect(insightRequests.length).toBeGreaterThan(1);
    expect(screen.queryByRole('dialog', { name: 'Add Cedear Transaction' })).not.toBeInTheDocument();
  });
});
