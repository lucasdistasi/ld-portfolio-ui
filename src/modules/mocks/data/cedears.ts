import type { CedearsInsightsResponse } from '@/modules/cedears/types/responses/cedearsInsightsResponse.ts';
import type { CedearChangesResponse } from '@/modules/cedears/types/responses/cedearChangesResponse.ts';
import type { CedearDetailsResponse } from '@/modules/cedears/types/responses/cedearDetailsResponse.ts';
import type { BrokerResponse } from '@/modules/cedears/types/responses/brokerResponse.ts';
import type { BrokerBalanceResponse } from '@/modules/cedears/types/responses/brokerBalanceResponse.ts';
import type { BalanceSummaryResponse } from '@/modules/cedears/types/responses/balanceSummaryResponse.ts';
import type { CedearTopGainerResponse } from '@/modules/cedears/types/responses/gainerResponse.ts';
import type { HistoricalBalanceResponse } from '@/modules/cedears/types/responses/historicalBalanceResponse.ts';
import type { TopCedearsResponse } from '@/modules/cedears/types/responses/topCedearResponse.ts';
import { marketSnapshot } from './marketSnapshot.ts';

const positions = [
  {
    ticker: 'AAPL',
    name: 'Apple',
    quantity: 100,
    arsPrice: marketSnapshot.cedears.AAPL.certificateArs,
    usdPrice: marketSnapshot.cedears.AAPL.underlyingUsd / marketSnapshot.cedears.AAPL.ratio,
    ratio: marketSnapshot.cedears.AAPL.ratio,
    arsChange: marketSnapshot.cedears.AAPL.changeArs,
    usdChange: marketSnapshot.cedears.AAPL.changeUsd,
  },
  {
    ticker: 'NVDA',
    name: 'NVIDIA',
    quantity: 500,
    arsPrice: marketSnapshot.cedears.NVDA.certificateArs,
    usdPrice: marketSnapshot.cedears.NVDA.underlyingUsd / marketSnapshot.cedears.NVDA.ratio,
    ratio: marketSnapshot.cedears.NVDA.ratio,
    arsChange: marketSnapshot.cedears.NVDA.changeArs,
    usdChange: marketSnapshot.cedears.NVDA.changeUsd,
  },
  {
    ticker: 'SPY',
    name: 'SPDR S&P 500 ETF Trust',
    quantity: 1657,
    arsPrice: 100_000_000 / 1657,
    usdPrice: 64_516.12 / 1657,
    ratio: 20,
    arsChange: 0.6,
    usdChange: 0.6,
  },
];

const positionBalances = positions.map((position) => ({
  ...position,
  arsBalance: position.arsPrice * position.quantity,
  usdBalance: position.usdPrice * position.quantity,
}));

export const mockCedearArsBalance = positionBalances.reduce((sum, position) => sum + position.arsBalance, 0);
export const mockCedearUsdBalance = positionBalances.reduce((sum, position) => sum + position.usdBalance, 0);

export const cedearInsights: CedearsInsightsResponse[] = positionBalances.map((position) => ({
  ticker: position.ticker,
  quantity: position.quantity,
  percentage: {
    ars: Number(((position.arsBalance / mockCedearArsBalance) * 100).toFixed(2)),
    usd: Number(((position.usdBalance / mockCedearUsdBalance) * 100).toFixed(2)),
  },
  balance: {
    ars: position.arsBalance.toFixed(2),
    usd: position.usdBalance.toFixed(2),
  },
  currentPrice: {
    ars: position.arsPrice.toFixed(2),
    usd: position.usdPrice.toFixed(4),
  },
  lastDayPercentageChange: {
    ars: position.arsChange,
    usd: position.usdChange,
  },
  ratio: position.ratio,
  historicalSummary: {
    averageBuySellPrice: {
      averageBuyPrice: {
        ars: (position.arsPrice * 0.9).toFixed(2),
        usd: (position.usdPrice * 0.9).toFixed(4),
      },
      averageSellPrice: {
        ars: (position.arsPrice * 1.05).toFixed(2),
        usd: (position.usdPrice * 1.05).toFixed(4),
      },
    },
    historicalPnl: {
      ars: {
        realizedNet: (position.arsBalance * 0.04).toFixed(2),
        realizedPct: '8.50',
        unrealizedNet: (position.arsBalance * 0.1).toFixed(2),
        unrealizedPct: '11.11',
      },
      usd: {
        realizedNet: (position.usdBalance * 0.04).toFixed(2),
        realizedPct: '8.50',
        unrealizedNet: (position.usdBalance * 0.1).toFixed(2),
        unrealizedPct: '11.11',
      },
    },
  },
}));

export const cedearChanges: CedearChangesResponse[] = cedearInsights.map((cedear) => ({
  id: cedear.ticker,
  percentageChange24h: cedear.lastDayPercentageChange,
  currentPrice: cedear.currentPrice,
}));

export const cedearDetails: CedearDetailsResponse[] = positionBalances.map((cedear) => ({
  cedearInfo: {
    ticker: cedear.ticker,
    name: cedear.name,
    ratio: cedear.ratio,
    price: {
      ars: cedear.arsPrice.toFixed(2),
      usd: cedear.usdPrice.toFixed(4),
    },
    lastDayChange: {
      ars: cedear.arsChange,
      usd: cedear.usdChange,
    },
  },
  balance: {
    ars: cedear.arsBalance.toFixed(2),
    usd: cedear.usdBalance.toFixed(2),
  },
  brokers: [
    {
      brokerId: '1',
      name: 'Balanz',
      quantity: cedear.quantity,
      balance: {
        ars: cedear.arsBalance.toFixed(2),
        usd: cedear.usdBalance.toFixed(2),
      },
      percentage: 100,
    },
  ],
}));

export const brokers: BrokerResponse[] = [
  {
    id: '1',
    name: 'Balanz',
    canEdit: false,
    canDelete: false,
  },
  {
    id: '2',
    name: 'Bull Market',
    canEdit: true,
    canDelete: true,
  },
  {
    id: '3',
    name: 'IOL',
    canEdit: true,
    canDelete: true,
  },
  {
    id: '4',
    name: 'PPI',
    canEdit: true,
    canDelete: true,
  },
];

export const balanceSummary = {
  balance: {
    ars: mockCedearArsBalance.toFixed(2),
    usd: mockCedearUsdBalance.toFixed(2),
  },
  netChange24h: {
    ars: positionBalances.reduce((sum, item) => sum + item.arsBalance * (item.arsChange / 100), 0).toFixed(2),
    usd: positionBalances.reduce((sum, item) => sum + item.usdBalance * (item.usdChange / 100), 0).toFixed(2),
  },
  percentChange24h: {
    ars: Number(
      (
        positionBalances.reduce((sum, item) => sum + item.arsBalance * item.arsChange, 0) / mockCedearArsBalance
      ).toFixed(2),
    ),
    usd: Number(
      (
        positionBalances.reduce((sum, item) => sum + item.usdBalance * item.usdChange, 0) / mockCedearUsdBalance
      ).toFixed(2),
    ),
  },
} satisfies BalanceSummaryResponse;

export const topCedears: TopCedearsResponse = {
  ars: positionBalances
    .map((position) => ({
      ticker: position.ticker,
      balance: position.arsBalance.toFixed(2),
      percentage: Number(((position.arsBalance / mockCedearArsBalance) * 100).toFixed(2)),
    }))
    .sort((a, b) => Number(b.balance) - Number(a.balance)),
  usd: positionBalances
    .map((position) => ({
      ticker: position.ticker,
      balance: position.usdBalance.toFixed(2),
      percentage: Number(((position.usdBalance / mockCedearUsdBalance) * 100).toFixed(2)),
    }))
    .sort((a, b) => Number(b.balance) - Number(a.balance)),
};

export const brokerDistribution: BrokerBalanceResponse[] = [
  {
    name: 'Balanz',
    share: 0.55,
  },
  {
    name: 'IOL',
    share: 0.3,
  },
  {
    name: 'PPI',
    share: 0.15,
  },
].map(({ name, share }) => ({
  name,
  balance: {
    ars: (mockCedearArsBalance * share).toFixed(2),
    usd: (mockCedearUsdBalance * share).toFixed(2),
  },
  percentage: {
    ars: share * 100,
    usd: share * 100,
  },
}));

export const topGainer = {
  arsGainer: {
    ticker: 'NVDA',
    price: marketSnapshot.cedears.NVDA.certificateArs.toFixed(2),
    percentageLastDayChange: marketSnapshot.cedears.NVDA.changeArs.toFixed(2),
    netLastDayChange: (
      (marketSnapshot.cedears.NVDA.certificateArs * marketSnapshot.cedears.NVDA.changeArs) /
      100
    ).toFixed(2),
  },
  usdGainer: {
    ticker: 'NVDA',
    price: (marketSnapshot.cedears.NVDA.underlyingUsd / marketSnapshot.cedears.NVDA.ratio).toFixed(4),
    percentageLastDayChange: marketSnapshot.cedears.NVDA.changeUsd.toFixed(2),
    netLastDayChange: (
      ((marketSnapshot.cedears.NVDA.underlyingUsd / marketSnapshot.cedears.NVDA.ratio) *
        marketSnapshot.cedears.NVDA.changeUsd) /
      100
    ).toFixed(4),
  },
} satisfies CedearTopGainerResponse;

export function createCedearBalanceHistory(dates: string[]): HistoricalBalanceResponse {
  return {
    balances: dates.map((date, index) => {
      const currentPoint = index === dates.length - 1;
      const progress = dates.length <= 1 ? 1 : index / (dates.length - 1);
      const usd = currentPoint
        ? mockCedearUsdBalance
        : mockCedearUsdBalance * (0.86 + progress * 0.14 + Math.sin(index * 1.4) * 0.004);

      return {
        date,
        balance: {
          ars: (usd * marketSnapshot.cedears.arsUsdRate).toFixed(2),
          usd: usd.toFixed(2),
        },
      };
    }),
    change: {
      arsChange: 16.28,
      usdChange: 16.28,
    },
    priceDifference: {
      arsDifference: (mockCedearArsBalance - mockCedearArsBalance / 1.1628).toFixed(2),
      usdDifference: (mockCedearUsdBalance - mockCedearUsdBalance / 1.1628).toFixed(2),
    },
  };
}
