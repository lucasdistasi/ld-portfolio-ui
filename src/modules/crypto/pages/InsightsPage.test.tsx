import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import type * as Recharts from 'recharts';
import { env } from '@/shared/config/env';
import { renderWithQueryClient } from '@/test/renderWithQueryClient';
import { server } from '@/test/server';
import {
  cryptoBalanceDistribution,
  cryptoAssetAllocation,
  cryptoBtcDatesBalance,
  cryptoChanges,
  cryptoDatesBalance,
  cryptoInsightsSummary,
  cryptoPlatformDistribution,
} from '@/modules/mocks/data/crypto';
import { InsightsPage } from './InsightsPage';

// Bar labels only render once the animation ends, so skip it under test.
vi.mock('recharts', async (importOriginal) => {
  const recharts = await importOriginal<typeof Recharts>();
  return {
    ...recharts,
    Bar: (props: ComponentProps<typeof recharts.Bar>) => <recharts.Bar {...props} isAnimationActive={false} />,
  };
});

const INSIGHTS_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights`;
const CRYPTO_CHANGES_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/cryptos/change`;
const CRYPTO_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/dates-balances`;
const CRYPTO_BTC_DATES_BALANCE_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/btc-dates-balances`;
const CRYPTO_DISTRIBUTION_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/cryptos/balances`;
const ASSET_ALLOCATION_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/assets/allocation`;
const PLATFORM_DISTRIBUTION_URL = `${env.api.cryptoBalanceTrackerApiBaseUrl}/v1/insights/platforms/balances`;

const renderInsightsPage = () => {
  server.use(
    http.get(CRYPTO_DATES_BALANCE_URL, () => HttpResponse.json(cryptoDatesBalance)),
    http.get(CRYPTO_BTC_DATES_BALANCE_URL, () => HttpResponse.json(cryptoBtcDatesBalance)),
    http.get(CRYPTO_CHANGES_URL, () => HttpResponse.json(cryptoChanges)),
    http.get(CRYPTO_DISTRIBUTION_URL, () => HttpResponse.json(cryptoBalanceDistribution)),
    http.get(ASSET_ALLOCATION_URL, () => HttpResponse.json(cryptoAssetAllocation)),
    http.get(PLATFORM_DISTRIBUTION_URL, () => HttpResponse.json(cryptoPlatformDistribution)),
  );

  return renderWithQueryClient(
    <MemoryRouter>
      <InsightsPage />
    </MemoryRouter>,
  );
};

describe('Crypto InsightsPage', () => {
  it('renders summary cards from the insights endpoint, including best and worst performers', async () => {
    server.use(
      http.get(INSIGHTS_URL, () =>
        HttpResponse.json({
          balances: {
            total: {
              usd: '5125230',
              btc: '0.0025',
            },
            liquidity: '8450.00',
          },
          change24h: {
            usd: {
              amount: '25.00',
              percentage: 8.47,
            },
            btc: {
              amount: '0.0001',
              percentage: 1.07,
            },
          },
          topPerformers24h: {
            best: {
              id: 'solana',
              name: 'Solana',
              symbol: 'SOL',
              image: 'https://example.com/sol.png',
              price: {
                usd: '142.50',
              },
              change24h: {
                percentage: 5.65,
              },
            },
            worst: {
              id: 'ethereum',
              name: 'Ethereum',
              symbol: 'ETH',
              image: 'https://example.com/eth.png',
              price: {
                usd: '3120.40',
              },
              change24h: {
                percentage: -1.42,
              },
            },
          },
        }),
      ),
    );

    renderInsightsPage();

    const ticker = await screen.findByRole('group', { name: 'Crypto price changes' });
    expect(ticker).toHaveTextContent('BTC');
    expect(ticker).toHaveTextContent('$46228.00');
    expect(ticker).toHaveTextContent('-1.76%');
    expect(ticker).toHaveTextContent('SOL');
    expect(ticker).toHaveTextContent('$59.19');

    const totalHoldingsCard = (await screen.findByText('Total Holdings')).closest<HTMLElement>('[data-slot="card"]');
    expect(totalHoldingsCard).not.toBeNull();
    expect(totalHoldingsCard!.parentElement).toHaveClass('xl:grid-cols-5');
    expect(totalHoldingsCard!.parentElement?.children).toHaveLength(5);
    expect(within(totalHoldingsCard!).getByText('$5,125,230.00')).toBeInTheDocument();
    expect(within(totalHoldingsCard!).getByText('+$25.00')).toBeInTheDocument();
    expect(within(totalHoldingsCard!).getByText('+8.47%')).toBeInTheDocument();

    const btcCard = screen.getByText('Value in BTC').closest<HTMLElement>('[data-slot="card"]');
    expect(btcCard).not.toBeNull();
    expect(within(btcCard!).getByText('₿ 0.0025')).toBeInTheDocument();
    expect(within(btcCard!).getByText('+₿0.0001')).toBeInTheDocument();

    const liquidityCard = screen.getByText('Liquidity').closest<HTMLElement>('[data-slot="card"]');
    expect(liquidityCard).not.toBeNull();
    expect(within(liquidityCard!).getByText('$8,450.00')).toBeInTheDocument();
    expect(within(liquidityCard!).queryByText('Net 24h')).not.toBeInTheDocument();

    const bestCard = screen.getByText('Best 24h Performer').closest<HTMLElement>('[data-slot="card"]');
    expect(bestCard).not.toBeNull();
    expect(within(bestCard!).getByText('Solana')).toBeInTheDocument();
    expect(within(bestCard!).getByText('$142.50')).toBeInTheDocument();
    expect(within(bestCard!).getByText('+5.65%')).toBeInTheDocument();

    const worstCard = screen.getByText('Worst 24h Performer').closest<HTMLElement>('[data-slot="card"]');
    expect(worstCard).not.toBeNull();
    expect(bestCard!.parentElement).toBe(totalHoldingsCard!.parentElement);
    expect(worstCard!.parentElement).toBe(totalHoldingsCard!.parentElement);
    expect(within(worstCard!).getByText('Ethereum')).toBeInTheDocument();
    expect(within(worstCard!).getByText('$3,120.40')).toBeInTheDocument();
    expect(within(worstCard!).getByText('-1.42%')).toBeInTheDocument();
  });

  it('shows placeholders when BTC metrics and performers are unavailable', async () => {
    server.use(
      http.get(INSIGHTS_URL, () =>
        HttpResponse.json({
          balances: {
            total: {
              usd: null,
              btc: null,
            },
            liquidity: null,
          },
          change24h: {
            usd: null,
            btc: null,
          },
          topPerformers24h: {
            best: null,
            worst: null,
          },
        }),
      ),
    );

    renderInsightsPage();

    const totalHoldingsCard = (await screen.findByText('Total Holdings')).closest<HTMLElement>('[data-slot="card"]');
    expect(totalHoldingsCard).not.toBeNull();
    expect(within(totalHoldingsCard!).getAllByText('—')).toHaveLength(3);

    const btcCard = screen.getByText('Value in BTC').closest<HTMLElement>('[data-slot="card"]');
    expect(btcCard).not.toBeNull();
    expect(within(btcCard!).getAllByText('—')).toHaveLength(3);

    const bestCard = screen.getByText('Best 24h Performer').closest<HTMLElement>('[data-slot="card"]');
    const worstCard = screen.getByText('Worst 24h Performer').closest<HTMLElement>('[data-slot="card"]');
    expect(bestCard).not.toBeNull();
    expect(worstCard).not.toBeNull();
    expect(within(bestCard!).getByText('—')).toBeInTheDocument();
    expect(within(worstCard!).getByText('—')).toBeInTheDocument();
  });

  it('renders the crypto distribution fields, including the backend-provided Others aggregate', async () => {
    server.use(http.get(INSIGHTS_URL, () => HttpResponse.json(cryptoInsightsSummary)));
    renderInsightsPage();

    const distributionCard = (await screen.findByText('Crypto Distribution')).closest<HTMLElement>(
      '[data-slot="card"]',
    );
    expect(distributionCard).not.toBeNull();
    expect(within(distributionCard!).getByText('BTC')).toBeInTheDocument();
    expect(within(distributionCard!).getByText('40.00%')).toBeInTheDocument();
    expect(within(distributionCard!).getByText('Others')).toBeInTheDocument();
    expect(within(distributionCard!).queryByText('4 cryptos')).not.toBeInTheDocument();
    expect(within(distributionCard!).getByText('7.50%')).toBeInTheDocument();
    expect(within(distributionCard!).queryByText('Bitcoin')).not.toBeInTheDocument();
    expect(within(distributionCard!).queryByText('$8,000.00')).not.toBeInTheDocument();
  });

  it('renders asset allocation before crypto distribution in the three-chart row', async () => {
    server.use(http.get(INSIGHTS_URL, () => HttpResponse.json(cryptoInsightsSummary)));
    renderInsightsPage();

    const allocationCard = (await screen.findByText('Asset Allocation')).closest<HTMLElement>('[data-slot="card"]');
    const cryptoCard = screen.getByText('Crypto Distribution').closest<HTMLElement>('[data-slot="card"]');
    const platformCard = screen.getByText('Platform Distribution').closest<HTMLElement>('[data-slot="card"]');

    expect(allocationCard).not.toBeNull();
    expect(cryptoCard).not.toBeNull();
    expect(platformCard).not.toBeNull();
    expect(allocationCard!.parentElement).toHaveClass('xl:grid-cols-3');
    expect(allocationCard!.parentElement).toBe(cryptoCard!.parentElement);
    expect(allocationCard!.parentElement).toBe(platformCard!.parentElement);
    expect(allocationCard!.compareDocumentPosition(cryptoCard!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(within(allocationCard!).getByText('Bitcoin')).toBeInTheDocument();
    expect(within(allocationCard!).getByText('Stablecoins')).toBeInTheDocument();
    expect(within(allocationCard!).getByText('Altcoins')).toBeInTheDocument();
    expect(within(allocationCard!).getByText('40.00%')).toBeInTheDocument();
    expect(within(allocationCard!).getByText('10.50%')).toBeInTheDocument();
    expect(within(allocationCard!).getByText('49.50%')).toBeInTheDocument();
  });

  it('renders the platform distribution fields, including the backend-provided Others aggregate', async () => {
    server.use(http.get(INSIGHTS_URL, () => HttpResponse.json(cryptoInsightsSummary)));
    renderInsightsPage();

    const distributionCard = (await screen.findByText('Platform Distribution')).closest<HTMLElement>(
      '[data-slot="card"]',
    );
    expect(distributionCard).not.toBeNull();
    expect(within(distributionCard!).getByText('Binance')).toBeInTheDocument();
    expect(within(distributionCard!).getByText('30.00%')).toBeInTheDocument();
    expect(within(distributionCard!).getByText('Others')).toBeInTheDocument();
    expect(within(distributionCard!).queryByText('Others (4)')).not.toBeInTheDocument();
  });
});
