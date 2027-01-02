import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { DailyBalanceChart } from '@/modules/crypto/components/DailyBalanceChart';
import { DailyBtcBalanceChart } from '@/modules/crypto/components/DailyBtcBalanceChart';
import { DistributionChart } from '@/modules/crypto/components/DistributionChart';
import { useGetCryptoInsightsSummary } from '@/modules/crypto/hooks/useGetCryptoInsightsSummary';
import { useGetAssetAllocation } from '@/modules/crypto/hooks/useGetAssetAllocation';
import { useGetCryptoDistribution } from '@/modules/crypto/hooks/useGetCryptoDistribution';
import { useGetPlatformDistribution } from '@/modules/crypto/hooks/useGetPlatformDistribution';
import type {
  CryptoInsightsSummaryResponse,
  TopPerformerResponse,
} from '@/modules/crypto/types/responses/cryptoInsightsSummaryResponse';
import {
  toAssetAllocationEntries,
  toCryptoDistributionEntries,
  toPlatformDistributionEntries,
} from '@/modules/crypto/utils/distributionAdapters';
import { ErrorCard } from '@/shared/components/ErrorCard';
import { MarketTicker, type MarketTickerAsset } from '@/shared/components/MarketTicker';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { useGetCryptoChanges } from '@/modules/crypto/hooks/useGetCryptoChanges.ts';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { CRYPTO_IMAGES } from '../constants/cryptoImages';

const MAX_AMOUNT_FONT_SIZE = 24;
const MIN_AMOUNT_FONT_SIZE = 12;

function formatUsd(value: string | null) {
  if (value === null) return '—';

  return `$${Number(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function FitAmount({ value }: { value: string }) {
  const amountRef = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState(MAX_AMOUNT_FONT_SIZE);

  useLayoutEffect(() => {
    const amount = amountRef.current;
    const container = amount?.parentElement;
    if (!amount || !container) return;

    let lastMeasuredWidth = 0;
    const fitAmount = (availableWidth: number) => {
      if (availableWidth <= 0) return;

      lastMeasuredWidth = availableWidth;
      amount.style.fontSize = `${MAX_AMOUNT_FONT_SIZE}px`;
      const textWidth = amount.scrollWidth;
      if (textWidth <= 0) return;

      const nextFontSize = Math.max(
        MIN_AMOUNT_FONT_SIZE,
        Math.min(MAX_AMOUNT_FONT_SIZE, (MAX_AMOUNT_FONT_SIZE * availableWidth) / textWidth),
      );
      setFontSize((currentFontSize) =>
        Math.abs(currentFontSize - nextFontSize) < 0.1 ? currentFontSize : nextFontSize,
      );
    };

    fitAmount(container.clientWidth);

    const resizeObserver = new ResizeObserver(([entry]) => {
      const availableWidth = entry.contentRect.width;
      if (Math.abs(availableWidth - lastMeasuredWidth) < 0.5) return;
      fitAmount(availableWidth);
    });
    resizeObserver.observe(container);

    return () => resizeObserver.disconnect();
  }, [value]);

  return (
    <span ref={amountRef} className="block w-full leading-tight whitespace-nowrap" style={{ fontSize }}>
      {value}
    </span>
  );
}

function TrendBadge({
  value,
  prefix = '',
  suffix = '',
  minimumFractionDigits = 2,
  maximumFractionDigits = 2,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
}) {
  const positive = value >= 0;
  const color = positive ? 'text-emerald-400' : 'text-red-400';
  const sign = positive ? '+' : '-';
  const Icon = positive ? TrendingUp : TrendingDown;

  return (
    <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
      <Icon className="h-4 w-4" />
      {sign}
      {prefix}
      {Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits,
        maximumFractionDigits,
      })}
      {suffix}
    </span>
  );
}

function SensitiveUsdValue({ value }: { value: string | null }) {
  return value === null ? (
    <>—</>
  ) : (
    <SensitiveValue>
      <FitAmount value={formatUsd(value)} />
    </SensitiveValue>
  );
}

function TotalHoldingsCard({ summary }: { summary: CryptoInsightsSummaryResponse }) {
  const usdChange = summary.change24h.usd;

  return (
    <Card className="bg-card border-border text-card-foreground min-w-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Total Holdings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex min-h-10 items-center">
          <p className="text-2xl font-semibold">
            <SensitiveUsdValue value={summary.balances.total.usd} />
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-xs">Net 24h</p>
            <p className="text-sm font-medium">
              {usdChange ? (
                <SensitiveValue>
                  <TrendBadge value={Number(usdChange.amount)} prefix="$" />
                </SensitiveValue>
              ) : (
                '—'
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs">% 24h</p>
            {usdChange ? <TrendBadge value={usdChange.percentage} suffix="%" /> : '—'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function BitcoinValueCard({ summary }: { summary: CryptoInsightsSummaryResponse }) {
  const btcChange = summary.change24h.btc;
  const btcBalance = summary.balances.total.btc;

  return (
    <Card className="bg-card border-border text-card-foreground min-w-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Value in BTC
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-2xl font-semibold">
              {btcBalance === null ? '—' : <SensitiveValue>₿ {Number(btcBalance).toFixed(4)}</SensitiveValue>}
            </p>
          </div>
          <img src={CRYPTO_IMAGES.bitcoin} alt="Bitcoin" className="h-10 w-10 shrink-0 rounded-full object-contain" />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-xs">Net 24h</p>
            <p className="text-sm font-medium">
              {btcChange ? (
                <SensitiveValue>
                  <TrendBadge
                    value={Number(btcChange.amount)}
                    prefix="₿"
                    minimumFractionDigits={4}
                    maximumFractionDigits={8}
                  />
                </SensitiveValue>
              ) : (
                '—'
              )}
            </p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground text-xs">% 24h</p>
            {btcChange ? <TrendBadge value={btcChange.percentage} suffix="%" /> : '—'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function LiquidityCard({ summary }: { summary: CryptoInsightsSummaryResponse }) {
  return (
    <Card className="bg-card border-border text-card-foreground min-w-0">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">Liquidity</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-2xl font-semibold">
              <SensitiveUsdValue value={summary.balances.liquidity} />
            </p>
          </div>
          <div className="relative h-10 w-[68px] shrink-0" aria-label="USDT and USDC">
            <img
              src={CRYPTO_IMAGES.usdCoin}
              alt="USDC"
              className="absolute top-0 right-0 h-10 w-10 rounded-full object-contain opacity-70"
            />
            <img
              src={CRYPTO_IMAGES.tether}
              alt="USDT"
              className="absolute top-0 left-0 z-10 h-10 w-10 rounded-full object-contain"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function PerformerCard({ title, performer }: { title: string; performer: TopPerformerResponse | null }) {
  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {performer ? (
          <>
            <div className="flex items-center gap-3">
              <span className="bg-muted flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full">
                {performer.image ? (
                  <img
                    src={performer.image}
                    alt={performer.name}
                    className={`h-full w-full object-contain ${performer.symbol.toUpperCase() === 'ETH' ? 'scale-125' : 'scale-110'}`}
                  />
                ) : (
                  <span aria-hidden="true" className="text-muted-foreground text-sm font-semibold">
                    {performer.symbol.slice(0, 1)}
                  </span>
                )}
              </span>
              <div>
                <p className="leading-tight font-semibold">{performer.name}</p>
                <p className="text-muted-foreground text-xs">{performer.symbol}</p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-muted-foreground text-xs">USD price</p>
                <p className="text-sm font-medium">{formatUsd(performer.price.usd)}</p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">24h change</p>
                <TrendBadge value={performer.change24h.percentage} suffix="%" />
              </div>
            </div>
          </>
        ) : (
          <p className="text-muted-foreground py-5 text-center text-2xl font-semibold">—</p>
        )}
      </CardContent>
    </Card>
  );
}

export const InsightsPage = () => {
  useDocumentTitle('Cryptos | Insights');

  const { data: summary, isLoading, error } = useGetCryptoInsightsSummary();
  const assetAllocationQuery = useGetAssetAllocation();
  const cryptoDistributionQuery = useGetCryptoDistribution();
  const platformDistributionQuery = useGetPlatformDistribution();
  const { data: cryptoChanges } = useGetCryptoChanges();
  const tickerAssets = useMemo<MarketTickerAsset[]>(
    () =>
      (cryptoChanges?.cryptos ?? []).map((crypto) => ({
        id: crypto.coingeckoId,
        symbol: crypto.symbol ?? crypto.coingeckoId,
        quotes: [
          {
            currency: 'USD',
            price: crypto.price,
            percentageChange: crypto.percentageChange,
          },
        ],
      })),
    [cryptoChanges],
  );

  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">Crypto Portfolio</h1>

      <MarketTicker ariaLabel="Crypto price changes" assets={tickerAssets} />

      {isLoading && !summary && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-44 w-full rounded-lg" />
          ))}
        </div>
      )}
      {!isLoading && error && !summary && <ErrorCard {...getErrorProps(error)} />}
      {summary && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-5">
          <TotalHoldingsCard summary={summary} />
          <BitcoinValueCard summary={summary} />
          <LiquidityCard summary={summary} />
          <PerformerCard title="Best 24h Performer" performer={summary.topPerformers24h.best} />
          <PerformerCard title="Worst 24h Performer" performer={summary.topPerformers24h.worst} />
        </div>
      )}

      <DailyBalanceChart />
      <DailyBtcBalanceChart />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {assetAllocationQuery.data && (
          <DistributionChart
            title="Asset Allocation"
            data={toAssetAllocationEntries(assetAllocationQuery.data)}
            compact
            centerContent
            legendPosition="bottom"
          />
        )}
        {!assetAllocationQuery.data && assetAllocationQuery.isLoading && (
          <Skeleton className="h-[26rem] flex-1 rounded-lg" />
        )}
        {!assetAllocationQuery.data && !assetAllocationQuery.isLoading && assetAllocationQuery.error && (
          <ErrorCard {...getErrorProps(assetAllocationQuery.error)} />
        )}
        {cryptoDistributionQuery.data && (
          <DistributionChart
            title="Crypto Distribution"
            data={toCryptoDistributionEntries(cryptoDistributionQuery.data)}
            compact
            centerContent
            visualization="bars"
          />
        )}
        {!cryptoDistributionQuery.data && cryptoDistributionQuery.isLoading && (
          <Skeleton className="h-[26rem] flex-1 rounded-lg" />
        )}
        {!cryptoDistributionQuery.data && !cryptoDistributionQuery.isLoading && cryptoDistributionQuery.error && (
          <ErrorCard {...getErrorProps(cryptoDistributionQuery.error)} />
        )}
        {platformDistributionQuery.data && (
          <DistributionChart
            title="Platform Distribution"
            data={toPlatformDistributionEntries(platformDistributionQuery.data)}
            compact
            centerContent
            visualization="bars"
          />
        )}
        {!platformDistributionQuery.data && platformDistributionQuery.isLoading && (
          <Skeleton className="h-[26rem] flex-1 rounded-lg" />
        )}
        {!platformDistributionQuery.data && !platformDistributionQuery.isLoading && platformDistributionQuery.error && (
          <ErrorCard {...getErrorProps(platformDistributionQuery.error)} />
        )}
      </div>
    </div>
  );
};

export { InsightsPage as Component };
