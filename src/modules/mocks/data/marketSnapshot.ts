import type { AssetChangeResponse } from '@/modules/portfolio/types/responses/assetChangesResponse.ts';

export const MARKET_DATA_CACHED_AT = '2026-10-09T23:34:24.000Z';

export const marketSnapshot = {
  gold: {
    pricePerTroyOunceUsd: 4194.39,
    netChangeUsd: 56.6,
    percentageChange: 1.37,
  },
  crypto: {
    BTC: {
      priceUsd: 81768.06,
      percentageChange: 0.09,
    },
    ETH: {
      priceUsd: 2479.37,
      percentageChange: 0.26,
    },
  },
  cedears: {
    arsUsdRate: 1614.89,
    AAPL: {
      underlyingUsd: 336.64,
      certificateArs: 27160,
      ratio: 20,
      changeUsd: -1.11,
      changeArs: -1.23,
    },
    NVDA: {
      underlyingUsd: 229.28,
      certificateArs: 15460,
      ratio: 24,
      changeUsd: -0.52,
      changeArs: -0.45,
    },
  },
} as const;

export const MOCK_ASSET_CHANGES: AssetChangeResponse[] = [
  {
    symbol: 'AAPL',
    price: 336.64,
    percentageChange: -1.11,
  },
  {
    symbol: 'MSFT',
    price: 535.07,
    percentageChange: 2.38,
  },
  {
    symbol: 'NVDA',
    price: 229.28,
    percentageChange: -0.52,
  },
  {
    symbol: 'AMZN',
    price: 262.43,
    percentageChange: 3.29,
  },
  {
    symbol: 'SPY',
    price: 778.57,
    percentageChange: 0.6,
  },
];
