import type { DistributionEntry } from '@/modules/crypto/components/DistributionChart.tsx';
import type { CryptoDetailsResponse } from '@/modules/crypto/types/responses/cryptoDetailsResponse.ts';
import type { CryptoDistributionResponse } from '@/modules/crypto/types/responses/cryptoDistributionResponse.ts';
import type { AssetAllocationResponse } from '@/modules/crypto/types/responses/assetAllocationResponse.ts';
import type { PlatformDetailsResponse } from '@/modules/crypto/types/responses/platformDetailsResponse.ts';
import type { PlatformDistributionResponse } from '@/modules/crypto/types/responses/platformDistributionResponse.ts';

const DISTRIBUTION_COLORS = [
  '#f59e0b',
  '#60a5fa',
  '#a78bfa',
  '#fbbf24',
  '#34d399',
  '#38bdf8',
  '#fb923c',
  '#f472b6',
  '#e879f9',
  '#2dd4bf',
];

export const OTHERS_DISTRIBUTION_COLOR = '#94a3b8';

const ASSET_ALLOCATION_CATEGORIES = {
  bitcoin: { name: 'Bitcoin', color: '#f59e0b' },
  stablecoins: { name: 'Stablecoins', color: '#34d399' },
  altcoins: { name: 'Altcoins', color: '#60a5fa' },
} as const;

export function getDistributionColor(index: number) {
  return DISTRIBUTION_COLORS[index % DISTRIBUTION_COLORS.length];
}

export function toAssetAllocationEntries(allocation: AssetAllocationResponse): DistributionEntry[] {
  return allocation.assets.flatMap((asset) => {
    const category = ASSET_ALLOCATION_CATEGORIES[asset.type];
    if (asset.allocationPercentage === null) return [];

    return [
      {
        id: asset.type,
        name: category.name,
        value: asset.allocationPercentage,
        balanceUsd: asset.balanceUsd,
        color: category.color,
      },
    ];
  });
}

interface DistributionSource {
  balances: {
    usd: string | null;
  };
  allocationPercentage: number | null;
}

interface DistributionAggregate extends DistributionSource {
  name: string;
}

function mapDistributionEntries<TSource extends DistributionSource, TOthers extends DistributionAggregate>(
  sources: readonly TSource[],
  others: TOthers | null,
  getSource: (source: TSource) => {
    id: string;
    name: string;
    ticker?: string;
  },
  getAggregateCount: (aggregate: TOthers) => number,
): DistributionEntry[] {
  const entries = sources.flatMap((source, index) => {
    if (source.allocationPercentage === null) return [];

    return [
      {
        ...getSource(source),
        value: source.allocationPercentage,
        balanceUsd: source.balances.usd,
        color: getDistributionColor(index),
      },
    ];
  });

  if (!others || others.allocationPercentage === null) return entries;

  return [
    ...entries,
    {
      id: 'others',
      name: others.name,
      value: others.allocationPercentage,
      balanceUsd: others.balances.usd,
      aggregateCount: getAggregateCount(others),
      color: OTHERS_DISTRIBUTION_COLOR,
    },
  ];
}

export function toCryptoDistributionEntries(distribution: CryptoDistributionResponse): DistributionEntry[] {
  return mapDistributionEntries(
    distribution.cryptos,
    distribution.others,
    (crypto) => ({ id: crypto.coingeckoId, name: crypto.name, ticker: crypto.symbol }),
    (others) => others.cryptoCount,
  );
}

export function toPlatformDistributionEntries(distribution: PlatformDistributionResponse): DistributionEntry[] {
  return mapDistributionEntries(
    distribution.platforms,
    distribution.others,
    (platform) => ({ id: platform.id, name: platform.name }),
    (others) => others.platformCount,
  );
}

export function toCryptoDetailsPlatformDistributionEntries(details: CryptoDetailsResponse): DistributionEntry[] {
  return mapDistributionEntries(
    details.platforms.slice(0, details.topPlatformsLimit),
    details.others,
    (platform) => ({ id: platform.platformId, name: platform.platformName }),
    (others) => others.platformCount,
  );
}

export function toPlatformDetailsCryptoDistributionEntries(details: PlatformDetailsResponse): DistributionEntry[] {
  return mapDistributionEntries(
    details.cryptos.slice(0, details.topCryptosLimit),
    details.others,
    (crypto) => ({
      id: crypto.holdingId,
      name: crypto.name ?? crypto.coingeckoId,
      ...(crypto.symbol ? { ticker: crypto.symbol } : {}),
    }),
    (others) => others.cryptoCount,
  );
}
