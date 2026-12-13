import type { FearAndGreedIndexResponse } from '@/modules/portfolio/types/responses/fearAndGreedIndexResponse.ts';
import type { PortfolioAllocationResponse } from '@/modules/portfolio/types/responses/portfolioAllocationResponse.ts';
import type { TotalBalancesResponse } from '@/modules/portfolio/types/responses/totalBalancesSummaryResponse.ts';
import type { TopAssetsByBalanceResponse } from '@/modules/portfolio/types/responses/topAssetsByBalanceResponse.ts';
import type { AssetChangesResponse } from '@/modules/portfolio/types/responses/assetChangesResponse.ts';
import { MARKET_DATA_CACHED_AT, MOCK_ASSET_CHANGES } from './marketSnapshot.ts';
import { mockCedearUsdBalance } from './cedears.ts';
import { mockGoldBalance } from './gold.ts';

export const mockCryptoBalance = 18_200.4;

const totalBalance = mockCryptoBalance + mockCedearUsdBalance + mockGoldBalance;
const portfolioPercent = (balance: number) => Number(((balance / totalBalance) * 100).toFixed(2));
const dailyNetChange = mockGoldBalance * 0.0137 - mockCryptoBalance * 0.0112 - mockCedearUsdBalance * 0.0067;

export const totalBalancesSummary = {
  data: {
    all: {
      balance: totalBalance.toFixed(2),
      netChange24h: dailyNetChange.toFixed(2),
      percentChange24h: Number(((dailyNetChange / totalBalance) * 100).toFixed(2)),
    },
    crypto: {
      balance: mockCryptoBalance.toFixed(2),
      netChange24h: '-206.50',
      percentChange24h: -1.12,
    },
    cedears: {
      balance: mockCedearUsdBalance.toFixed(2),
      netChange24h: (mockCedearUsdBalance * -0.0067).toFixed(2),
      percentChange24h: -0.67,
    },
    gold: {
      balance: mockGoldBalance.toFixed(2),
      netChange24h: (mockGoldBalance * 0.0137).toFixed(2),
      percentChange24h: 1.37,
    },
  },
  cachedAt: MARKET_DATA_CACHED_AT,
} satisfies TotalBalancesResponse;

export const portfolioAllocation = {
  data: {
    gold: portfolioPercent(mockGoldBalance),
    cedears: portfolioPercent(mockCedearUsdBalance),
    crypto: portfolioPercent(mockCryptoBalance),
  },
  cachedAt: MARKET_DATA_CACHED_AT,
} satisfies PortfolioAllocationResponse;

export const fearAndGreedIndexes = {
  data: {
    crypto: {
      alternativeme: {
        value: 24,
        description: 'Extreme Fear',
        date: '2026-11-10',
        lastUpdatedAt: '2026-11-10T10:00:00Z',
      },
      coingecko: {
        value: 26,
        description: 'Fear',
        date: '2026-11-10',
        lastUpdatedAt: '2026-11-10T10:00:00Z',
      },
      coinmarketcap: {
        value: 27,
        description: 'Fear',
        date: '2026-11-10',
        lastUpdatedAt: '2026-11-10T10:00:00Z',
      },
    },
    stock: {
      value: 45,
      description: 'Neutral',
    },
  },
  cachedAt: MARKET_DATA_CACHED_AT,
} satisfies FearAndGreedIndexResponse;

export const assetChangesResponse = {
  data: MOCK_ASSET_CHANGES,
  cachedAt: MARKET_DATA_CACHED_AT,
} satisfies AssetChangesResponse;

export const topAssetsByBalance = {
  data: [
    {
      ticker: 'XAU',
      balance: mockGoldBalance.toFixed(2),
      allocation: portfolioPercent(mockGoldBalance),
    },
    {
      ticker: 'BTC',
      balance: '12000.00',
      allocation: portfolioPercent(12_000),
    },
    {
      ticker: 'ETH',
      balance: '6200.40',
      allocation: portfolioPercent(6_200.4),
    },
    {
      ticker: 'NVDA',
      balance: '4776.67',
      allocation: portfolioPercent(4776.67),
    },
    {
      ticker: 'AAPL',
      balance: '1683.20',
      allocation: portfolioPercent(1683.2),
    },
  ],
  cachedAt: MARKET_DATA_CACHED_AT,
} satisfies TopAssetsByBalanceResponse;
