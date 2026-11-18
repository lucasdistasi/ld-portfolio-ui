import { useLayoutEffect, useRef, useState } from 'react';
import { Card } from '@/shared/shadcn/components/ui/card';
import type { AssetChangeResponse } from '@/modules/portfolio/types/responses/assetChangesResponse.ts';

interface StockTickerProps {
  assets: AssetChangeResponse[];
}

interface TickerLayout {
  repeatCount: number;
  duration: number;
}

function StockTickerItem({ asset }: { asset: AssetChangeResponse }) {
  const isZeroOrUnavailable = asset.percentageChange === null || asset.percentageChange === 0;
  const isPositive = asset.percentageChange !== null && asset.percentageChange > 0;
  return (
    <div className="stock-ticker-item">
      <div>
        <p className="stock-ticker-symbol">{asset.symbol}</p>
        <p className="stock-ticker-price">{asset.price === null ? '—' : `$${asset.price.toFixed(2)}`}</p>
      </div>
      <p
        className="stock-ticker-change"
        style={{ color: isZeroOrUnavailable ? 'var(--muted-foreground)' : isPositive ? '#10b981' : '#ef4444' }}
      >
        {asset.percentageChange === null ? '—' : `${isPositive ? '+' : ''}${asset.percentageChange.toFixed(2)}%`}
      </p>
    </div>
  );
}

export function StockTicker({ assets }: StockTickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<TickerLayout>({ repeatCount: 1, duration: 35 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;

    if (!container || !measure || assets.length === 0 || typeof ResizeObserver === 'undefined') return;

    const recompute = () => {
      const singleItemWidth = measure.scrollWidth / assets.length;
      const containerWidth = container.offsetWidth;
      const baseWidth = singleItemWidth * assets.length;
      const count = baseWidth > 0 ? Math.max(1, Math.ceil(containerWidth / baseWidth)) : 1;

      // Based on an actual DOM measurement (scrollWidth/offsetWidth). It does not
      // exist until the layout is painted, so it cannot be calculated during render.
      setLayout({
        repeatCount: count,
        duration: Math.max(10, (baseWidth * count) / 65),
      });
    };

    recompute();
    const resizeObserver = new ResizeObserver(recompute);
    resizeObserver.observe(container);
    return () => resizeObserver.disconnect();
  }, [assets]);

  if (assets.length === 0) return null;

  const repeated = Array.from({ length: layout.repeatCount }, (_, copyIndex) =>
    assets.map((asset) => ({ ...asset, _copyIndex: copyIndex })),
  ).flat();

  return (
    <Card role="group" aria-label="Portfolio asset price changes" className="bg-card border-border overflow-hidden">
      <div ref={containerRef} className="group relative w-full overflow-hidden py-4">
        {/* Invisible element: renders a base copy to measure widths */}
        <div
          ref={measureRef}
          aria-hidden="true"
          className="stock-ticker-half"
          style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}
        >
          {assets.map((asset) => (
            <StockTickerItem key={`measure-${asset.symbol}`} asset={asset} />
          ))}
        </div>

        {/* Animated track: two identical halves, -50% translate = seamless loop */}
        <div className="stock-ticker-track" style={{ animationDuration: `${layout.duration}s` }}>
          <div className="stock-ticker-half">
            {repeated.map((asset) => (
              <StockTickerItem key={`a-${asset.symbol}-${asset._copyIndex}`} asset={asset} />
            ))}
          </div>
          <div className="stock-ticker-half" aria-hidden="true">
            {repeated.map((asset) => (
              <StockTickerItem key={`b-${asset.symbol}-${asset._copyIndex}`} asset={asset} />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
