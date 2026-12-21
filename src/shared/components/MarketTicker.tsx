import { useLayoutEffect, useRef, useState } from 'react';
import { Card } from '@/shared/shadcn/components/ui/card';

export type MarketTickerCurrency = 'ARS' | 'USD';

export interface MarketTickerQuote {
  currency: MarketTickerCurrency;
  price: number | string | null;
  percentageChange: number | null;
  showCurrencyCode?: boolean;
}

export interface MarketTickerAsset {
  id: string;
  symbol: string;
  quotes: MarketTickerQuote[];
}

interface MarketTickerProps {
  ariaLabel: string;
  assets: MarketTickerAsset[];
}

interface TickerLayout {
  repeatCount: number;
  duration: number;
}

function formatPrice(price: number | string | null, currency: MarketTickerCurrency) {
  if (price === null || (typeof price === 'string' && price.trim() === '')) return '—';

  const numericPrice = Number(price);
  if (!Number.isFinite(numericPrice)) return '—';

  return new Intl.NumberFormat(currency === 'ARS' ? 'es-AR' : 'en-US', {
    style: 'currency',
    currency,
    useGrouping: false,
    minimumFractionDigits: 2,
    maximumFractionDigits: Math.abs(numericPrice) < 0.01 ? 8 : 2,
  }).format(numericPrice);
}

function formatPercentageChange(value: number | null) {
  if (value === null || !Number.isFinite(value)) return '—';

  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function getPercentageChangeColor(value: number | null) {
  if (value === null || !Number.isFinite(value) || value === 0) {
    return 'var(--muted-foreground)';
  }

  if (value > 0) return '#10b981';
  return '#ef4444';
}

function MarketTickerItem({ asset }: { asset: MarketTickerAsset }) {
  return (
    <div className="market-ticker-item">
      <div>
        <p className="market-ticker-symbol">{asset.symbol}</p>
        <div className="market-ticker-quotes">
          {asset.quotes.map((quote) => (
            <p key={quote.currency} className="market-ticker-price">
              {quote.showCurrencyCode ? (
                <>
                  <span className="market-ticker-currency">{quote.currency}</span>{' '}
                </>
              ) : null}
              {formatPrice(quote.price, quote.currency)}
            </p>
          ))}
        </div>
      </div>
      <div className="market-ticker-changes">
        <div className="market-ticker-heading-spacer" aria-hidden="true" />
        {asset.quotes.map((quote) => {
          const value = quote.percentageChange;
          const color = getPercentageChangeColor(value);

          return (
            <p key={quote.currency} className="market-ticker-change" style={{ color }}>
              {formatPercentageChange(value)}
            </p>
          );
        })}
      </div>
    </div>
  );
}

export function MarketTicker({ ariaLabel, assets }: MarketTickerProps) {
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

      // Widths only exist after paint, so calculate the repeating layout from the measured DOM.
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
    assets.map((asset) => ({ asset, copyIndex })),
  ).flat();

  return (
    <Card role="group" aria-label={ariaLabel} className="bg-card border-border overflow-hidden">
      <div ref={containerRef} className="group relative w-full overflow-hidden py-4">
        <div
          ref={measureRef}
          aria-hidden="true"
          className="market-ticker-half"
          style={{ position: 'absolute', visibility: 'hidden', pointerEvents: 'none' }}
        >
          {assets.map((asset) => (
            <MarketTickerItem key={`measure-${asset.id}`} asset={asset} />
          ))}
        </div>

        <div className="market-ticker-track" style={{ animationDuration: `${layout.duration}s` }}>
          <div className="market-ticker-half">
            {repeated.map(({ asset, copyIndex }) => (
              <MarketTickerItem key={`a-${asset.id}-${copyIndex}`} asset={asset} />
            ))}
          </div>
          <div className="market-ticker-half" aria-hidden="true">
            {repeated.map(({ asset, copyIndex }) => (
              <MarketTickerItem key={`b-${asset.id}-${copyIndex}`} asset={asset} />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
