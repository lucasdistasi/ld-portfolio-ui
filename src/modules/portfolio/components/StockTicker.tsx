import { useMemo } from 'react';
import { MarketTicker, type MarketTickerAsset } from '@/shared/components/MarketTicker';
import type { AssetChangeResponse } from '@/modules/portfolio/types/responses/assetChangesResponse.ts';

interface StockTickerProps {
  assets: AssetChangeResponse[];
}

export function StockTicker({ assets }: StockTickerProps) {
  const tickerAssets = useMemo<MarketTickerAsset[]>(
    () =>
      assets.map((asset, index) => ({
        id: `${asset.symbol}-${index}`,
        symbol: asset.symbol,
        quotes: [
          {
            currency: 'USD',
            price: asset.price,
            percentageChange: asset.percentageChange,
          },
        ],
      })),
    [assets],
  );

  return <MarketTicker ariaLabel="Portfolio asset price changes" assets={tickerAssets} />;
}
