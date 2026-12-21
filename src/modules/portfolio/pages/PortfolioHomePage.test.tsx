import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { env } from '@/shared/config/env.ts';
import { renderWithQueryClient } from '@/test/renderWithQueryClient.tsx';
import { server } from '@/test/server.ts';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import PortfolioHomePage from './PortfolioHomePage.tsx';

const PORTFOLIO_API = env.api.portfolioBalanceTrackerApiBaseUrl;
const TRANSACTIONS_API = env.api.transactionServiceApiBaseUrl;
const TOTAL_BALANCES_URL = `${PORTFOLIO_API}/v1/portfolio/total-balances`;
const ALLOCATION_URL = `${PORTFOLIO_API}/v1/portfolio/allocation`;
const FEAR_GREED_URL = `${PORTFOLIO_API}/v1/portfolio/fear-and-greed-index`;
const TOP_ASSETS_URL = `${PORTFOLIO_API}/v1/portfolio/top-assets`;
const BALANCE_HISTORY_URL = `${PORTFOLIO_API}/v1/portfolio/balances/history`;
const ASSET_CHANGES_URL = `${PORTFOLIO_API}/v1/portfolio/assets/change`;
const LATEST_TRANSACTIONS_URL = `${TRANSACTIONS_API}/v1/latest-transactions`;

const cachedAt = '2026-11-10T10:00:00';

beforeEach(() => {
  localStorage.removeItem('privacy-mode');
  act(() => usePrivacyMode.setState({ isHidden: false }));
});

afterEach(() => {
  localStorage.removeItem('privacy-mode');
  act(() => usePrivacyMode.setState({ isHidden: false }));
});

function registerDashboardHandlers() {
  const historyRequests: URL[] = [];

  server.use(
    http.get(TOTAL_BALANCES_URL, () =>
      HttpResponse.json({
        data: {
          all: {
            balance: '1000000.00',
            netChange24h: '1000.00',
            percentChange24h: 0.1,
          },
          crypto: {
            balance: '500000.25',
            netChange24h: '5000.00',
            percentChange24h: 1.0,
          },
          cedears: {
            balance: '300000.00',
            netChange24h: '-2000.00',
            percentChange24h: -0.67,
          },
          gold: {
            balance: '200000.00',
            netChange24h: '1000.00',
            percentChange24h: 0.5,
          },
        },
        cachedAt,
      }),
    ),
    http.get(ALLOCATION_URL, () =>
      HttpResponse.json({
        data: {
          crypto: 50,
          cedears: 30,
          gold: 20,
        },
        cachedAt,
      }),
    ),
    http.get(FEAR_GREED_URL, () =>
      HttpResponse.json({
        data: {
          crypto: {
            alternativeme: {
              value: 89,
              description: 'extreme greed',
              date: '2026-11-10',
              lastUpdatedAt: '2026-11-10T10:00:00Z',
            },
            coingecko: {
              value: 38,
              description: 'fear',
              date: '2026-11-10',
              lastUpdatedAt: '2026-11-10T10:00:00Z',
            },
            coinmarketcap: {
              value: 20,
              description: 'Extreme Fear',
              date: '2026-11-10',
              lastUpdatedAt: '2026-11-10T10:00:00Z',
            },
          },
          stock: {
            value: 45,
            description: 'neutral',
          },
        },
        cachedAt,
      }),
    ),
    http.get(TOP_ASSETS_URL, () =>
      HttpResponse.json({
        data: [
          {
            ticker: 'BTC',
            balance: '500000.00',
            allocation: 50,
          },
          {
            ticker: 'AAPL',
            balance: '300000.00',
            allocation: 30,
          },
        ],
        cachedAt,
      }),
    ),
    http.get(BALANCE_HISTORY_URL, ({ request }) => {
      historyRequests.push(new URL(request.url));
      return HttpResponse.json({
        data: {
          balances: [
            {
              date: '2026-11-01',
              balance: '980000.00',
            },
            {
              date: '2026-11-10',
              balance: '1000000.00',
            },
          ],
          percentChange: 2.04,
          absoluteChange: '20000.00',
        },
        cachedAt,
      });
    }),
    http.get(ASSET_CHANGES_URL, () =>
      HttpResponse.json({
        data: [
          {
            symbol: 'BTC',
            price: 85000.5,
            percentageChange: 1.2,
          },
          {
            symbol: 'ETH',
            price: null,
            percentageChange: null,
          },
        ],
        cachedAt,
      }),
    ),
    http.get(LATEST_TRANSACTIONS_URL, () =>
      HttpResponse.json([
        {
          asset: 'CRYPTO',
          ticker: 'BTC',
          name: 'Bitcoin',
          quantity: '0.5',
          transactionType: 'BUY',
          unitPrice: '80000.00',
          totalPrice: '40000.00',
          date: '2026-11-10T10:00:00Z',
        },
        {
          asset: 'GOLD',
          ticker: 'GOLD',
          name: 'Gold',
          quantity: '10',
          transactionType: 'BUY',
          unitPrice: '1250.00',
          totalPrice: '12500.00',
          date: '2026-11-09T12:00:00Z',
        },
      ]),
    ),
  );

  return historyRequests;
}

function serviceUnavailable(instance: string) {
  return HttpResponse.json(
    {
      title: 'Service unavailable',
      status: 503,
      detail: `The portfolio service is unavailable (${instance}).`,
      instance,
      errors: [],
    },
    { status: 503 },
  );
}

describe('PortfolioHomePage', () => {
  it('shows loading placeholders while the dashboard data is being fetched', async () => {
    registerDashboardHandlers();
    server.use(
      http.get(TOTAL_BALANCES_URL, async () => {
        await delay(50);
        return HttpResponse.json({
          data: {
            all: {
              balance: '1000000.00',
              netChange24h: '1000.00',
              percentChange24h: 0.1,
            },
            crypto: {
              balance: '500000.25',
              netChange24h: '5000.00',
              percentChange24h: 1.0,
            },
            cedears: {
              balance: '300000.00',
              netChange24h: '-2000.00',
              percentChange24h: -0.67,
            },
            gold: {
              balance: '200000.00',
              netChange24h: '1000.00',
              percentChange24h: 0.5,
            },
          },
          cachedAt,
        });
      }),
      http.get(LATEST_TRANSACTIONS_URL, async () => {
        await delay(50);
        return HttpResponse.json([]);
      }),
    );

    const { container } = renderWithQueryClient(<PortfolioHomePage />);
    const transactions = screen.getByRole('table', { name: 'Latest portfolio transactions' });

    expect(container.querySelector('.animate-pulse')).not.toBeNull();
    expect(transactions).toHaveAttribute('aria-busy', 'true');
    expect(await screen.findByRole('group', { name: 'Total portfolio summary' })).toBeInTheDocument();
    await screen.findByText('No transactions found');
    expect(container.querySelector('.animate-pulse')).toBeNull();
  });

  it('renders portfolio data and requests the selected balance-history range', async () => {
    const user = userEvent.setup();
    const historyRequests = registerDashboardHandlers();

    renderWithQueryClient(<PortfolioHomePage />);

    const totalSummary = await screen.findByRole('group', { name: 'Total portfolio summary' });
    expect(totalSummary).toHaveTextContent('$1,000,000.00');
    expect(screen.getByRole('group', { name: 'Crypto portfolio summary' })).toHaveTextContent('$500,000.25');

    const balanceHistory = screen.getByRole('group', { name: 'Portfolio balance history' });
    expect(balanceHistory).toHaveTextContent('Balance — Last Week');
    expect(screen.getByRole('combobox', { name: 'Balance history date range' })).toBeInTheDocument();
    expect(historyRequests[0]?.searchParams.get('dateRange')).toBe('ONE_WEEK');

    const rangeControls = screen.getByRole('group', { name: 'Balance history range' });
    await user.click(within(rangeControls).getByRole('button', { name: '1M' }));
    await waitFor(() => {
      expect(historyRequests.some((url) => url.searchParams.get('dateRange') === 'ONE_MONTH')).toBe(true);
    });
    expect(within(rangeControls).getByRole('button', { name: '1M' })).toHaveAttribute('aria-pressed', 'true');
    expect(balanceHistory).toHaveTextContent('Balance — Last Month');

    const cryptoFearGreed = screen.getByRole('group', { name: 'Crypto Fear & Greed Index' });
    expect(cryptoFearGreed).toHaveTextContent('CoinGecko');
    expect(cryptoFearGreed).toHaveTextContent('38');
    expect(cryptoFearGreed).toHaveTextContent('Fear');
    expect(cryptoFearGreed).toHaveTextContent('CoinMarketCap');
    expect(cryptoFearGreed).toHaveTextContent('20');
    expect(cryptoFearGreed).toHaveTextContent('EXTREME FEAR');
    expect(cryptoFearGreed).toHaveTextContent('Alternative.me');
    expect(cryptoFearGreed).toHaveTextContent('89');
    expect(cryptoFearGreed).toHaveTextContent('EXTREME GREED');

    const stocksFearGreed = screen.getByRole('group', { name: 'Stocks Fear & Greed Index' });
    expect(stocksFearGreed).toHaveTextContent('45');
    expect(stocksFearGreed).toHaveTextContent('Neutral');
    expect(stocksFearGreed).toHaveTextContent('Source: FearGreedMeter');
    expect(screen.getByRole('group', { name: 'Portfolio allocation' })).toHaveTextContent('50%');
    expect(screen.getByRole('group', { name: 'Top assets allocation' })).toHaveTextContent('BTC');

    const assetTicker = screen.getByRole('group', { name: 'Portfolio asset price changes' });
    expect(assetTicker).toHaveTextContent('BTC');
    expect(assetTicker).toHaveTextContent('$85000.50');
    expect(assetTicker).toHaveTextContent('ETH');
    expect(assetTicker).toHaveTextContent('—');

    const transactions = await screen.findByRole('table', { name: 'Latest portfolio transactions' });
    expect(within(transactions).getByRole('cell', { name: 'Bitcoin' })).toBeInTheDocument();
    expect(within(transactions).getAllByRole('cell', { name: 'BUY' })).toHaveLength(2);

    const goldRow = within(transactions).getByRole('cell', { name: 'Gold' }).closest('tr');
    expect(goldRow).not.toBeNull();
    expect(within(goldRow!).getByRole('cell', { name: 'November 9, 2026' })).toBeInTheDocument();
  });

  it('shows theme-appropriate em dashes for unavailable fear and greed sources', async () => {
    registerDashboardHandlers();
    server.use(
      http.get(FEAR_GREED_URL, () =>
        HttpResponse.json({
          data: {
            crypto: {
              alternativeme: null,
              coingecko: null,
              coinmarketcap: null,
            },
            stock: null,
          },
          cachedAt,
        }),
      ),
    );

    renderWithQueryClient(<PortfolioHomePage />);

    const cryptoFearGreed = await screen.findByRole('group', { name: 'Crypto Fear & Greed Index' });
    const unavailableCryptoValues = within(cryptoFearGreed).getAllByText('—');
    expect(unavailableCryptoValues).toHaveLength(6);
    unavailableCryptoValues.forEach((value) => expect(value).toHaveClass('text-foreground'));

    const stocksFearGreed = screen.getByRole('group', { name: 'Stocks Fear & Greed Index' });
    const unavailableStockValues = within(stocksFearGreed).getAllByText('—');
    expect(unavailableStockValues).toHaveLength(2);
    unavailableStockValues.forEach((value) => expect(value).toHaveClass('text-foreground'));
  });

  it('masks homepage balances and dollar changes while keeping percentage changes visible', async () => {
    registerDashboardHandlers();
    act(() => usePrivacyMode.getState().toggle());

    const { queryClient } = renderWithQueryClient(<PortfolioHomePage />);

    const totalSummary = await screen.findByRole('group', { name: 'Total portfolio summary' });
    await waitFor(() => expect(queryClient.isFetching()).toBe(0));
    expect(totalSummary).toHaveTextContent('••••••');
    expect(totalSummary).not.toHaveTextContent('$1,000,000.00');
    expect(totalSummary).not.toHaveTextContent('$1,000.00');
    expect(totalSummary).toHaveTextContent('0.10%');

    const balanceHistory = screen.getByRole('group', { name: 'Portfolio balance history' });
    expect(balanceHistory).toHaveTextContent('••••••');
    expect(balanceHistory).not.toHaveTextContent('$20,000.00');
    expect(balanceHistory).toHaveTextContent('2.04%');
  });

  it('shows empty states for empty chart data and 204 asset/transaction responses', async () => {
    registerDashboardHandlers();
    server.use(
      http.get(ALLOCATION_URL, () =>
        HttpResponse.json({
          data: {
            crypto: 0,
            cedears: 0,
            gold: 0,
          },
          cachedAt,
        }),
      ),
      http.get(TOP_ASSETS_URL, () => HttpResponse.json({ data: [], cachedAt })),
      http.get(BALANCE_HISTORY_URL, () =>
        HttpResponse.json({
          data: {
            balances: [],
            percentChange: 0,
            absoluteChange: '0.00',
          },
          cachedAt,
        }),
      ),
      http.get(ASSET_CHANGES_URL, () => new HttpResponse(null, { status: 204 })),
      http.get(LATEST_TRANSACTIONS_URL, () => new HttpResponse(null, { status: 204 })),
    );

    renderWithQueryClient(<PortfolioHomePage />);

    expect(
      await within(screen.getByRole('group', { name: 'Portfolio allocation' })).findByText('No assets found'),
    ).toBeInTheDocument();
    expect(
      await within(screen.getByRole('group', { name: 'Top assets allocation' })).findByText('No assets found'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('Not enough data for this time range. Try selecting a different range.'),
    ).toBeInTheDocument();
    expect(await screen.findByText('No transactions found')).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Portfolio asset price changes' })).not.toBeInTheDocument();
  });

  it('shows explicit errors when portfolio and transaction APIs fail', async () => {
    registerDashboardHandlers();
    server.use(
      http.get(TOTAL_BALANCES_URL, () => serviceUnavailable('/v1/portfolio/total-balances')),
      http.get(ALLOCATION_URL, () => serviceUnavailable('/v1/portfolio/allocation')),
      http.get(FEAR_GREED_URL, () => serviceUnavailable('/v1/portfolio/fear-and-greed-index')),
      http.get(TOP_ASSETS_URL, () => serviceUnavailable('/v1/portfolio/top-assets')),
      http.get(BALANCE_HISTORY_URL, () => serviceUnavailable('/v1/portfolio/balances/history')),
      http.get(ASSET_CHANGES_URL, () => new HttpResponse(null, { status: 204 })),
      http.get(LATEST_TRANSACTIONS_URL, () => serviceUnavailable('/v1/latest-transactions')),
    );

    renderWithQueryClient(<PortfolioHomePage />);

    expect((await screen.findByText('Unable to load portfolio balances.')).closest('[role="alert"]')).not.toBeNull();
    expect(
      (await screen.findByText('Unable to load fear and greed indexes.')).closest('[role="alert"]'),
    ).not.toBeNull();
    expect((await screen.findByText('Unable to load latest transactions.')).closest('[role="alert"]')).not.toBeNull();
    await waitFor(() => expect(screen.getAllByRole('alert')).toHaveLength(6));
  });
});
