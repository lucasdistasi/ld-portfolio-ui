import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { DailyBalanceChart } from '@/modules/crypto/components/DailyBalanceChart';
import { DailyBtcBalanceChart } from '@/modules/crypto/components/DailyBtcBalanceChart';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

const TOTAL_HOLDINGS = {
  balance: 18_200.4,
  netChange24h: -206.5,
  percentChange24h: -1.12,
};

const BTC_VALUE = {
  btc: 0.2917,
  usdEquivalent: 18_200.4,
  netChange24h: 0.0031,
  percentChange24h: 1.07,
};

const LIQUIDITY = {
  usdt: 1_240.0,
  usdc: 860.5,
  total: 2_100.5,
  netChange24h: 55.2,
  percentChange24h: 2.7,
};

const BTC_IMAGE_URL = 'https://assets.coingecko.com/coins/images/1/standard/bitcoin.png?1696501400';
const USDT_IMAGE_URL = 'https://assets.coingecko.com/coins/images/325/standard/Tether.png?1696501661';
const USDC_IMAGE_URL = 'https://assets.coingecko.com/coins/images/6319/standard/USDC.png?1769615602';

const TOP_GAINER = {
  name: 'Dogecoin',
  ticker: 'DOGE',
  imageUrl: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png',
  netChange24h: 7.81,
  percentChange24h: 4.88,
};

const CRYPTO_DISTRIBUTION: DistributionEntry[] = [
  { name: 'BTC', value: 22, color: '#f59e0b' },
  { name: 'ETH', value: 18, color: '#60a5fa' },
  { name: 'SOL', value: 12, color: '#a78bfa' },
  { name: 'BNB', value: 10, color: '#fbbf24' },
  { name: 'DOGE', value: 8, color: '#34d399' },
  { name: 'ADA', value: 7, color: '#38bdf8' },
  { name: 'XRP', value: 6, color: '#fb923c' },
  { name: 'AVAX', value: 5, color: '#f472b6' },
  { name: 'DOT', value: 4, color: '#e879f9' },
  { name: 'LINK', value: 3, color: '#2dd4bf' },
  { name: 'Others', value: 5, color: '#94a3b8' },
];

const PLATFORM_DISTRIBUTION: DistributionEntry[] = [
  { name: 'Binance', value: 45, color: '#f59e0b' },
  { name: 'Coinbase', value: 28, color: '#60a5fa' },
  { name: 'Kraken', value: 17, color: '#a78bfa' },
  { name: 'Others', value: 10, color: '#94a3b8' },
];

function TrendBadge({ value, prefix = '' }: { value: number; prefix?: string }) {
  const positive = value >= 0;
  const color = positive ? 'text-emerald-400' : 'text-red-400';
  const sign = positive ? '+' : '';
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
      <Icon className="h-4 w-4" />
      {sign}
      {prefix}
      {Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
    </span>
  );
}

export const InsightsPage = () => {
  useDocumentTitle('Cryptos | Insights');

  const holdingsPositive = TOTAL_HOLDINGS.percentChange24h >= 0;
  const holdingsTrendColor = holdingsPositive ? 'text-emerald-400' : 'text-red-400';
  const HoldingsIcon = holdingsPositive ? TrendingUp : TrendingDown;

  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">Crypto Portfolio</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 – Total Holdings */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Holdings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-muted-foreground text-xs">Balance</p>
              <p className="text-2xl font-semibold">
                <SensitiveValue>
                  $
                  {TOTAL_HOLDINGS.balance.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </SensitiveValue>
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <p className={`text-sm font-medium ${holdingsTrendColor}`}>
                  <SensitiveValue>
                    {TOTAL_HOLDINGS.netChange24h >= 0 ? '+' : ''}$
                    {Math.abs(TOTAL_HOLDINGS.netChange24h).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </SensitiveValue>
                </p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <p className={`text-sm font-medium ${holdingsTrendColor}`}>
                  {TOTAL_HOLDINGS.percentChange24h >= 0 ? '+' : ''}
                  {TOTAL_HOLDINGS.percentChange24h.toFixed(2)}%
                </p>
              </div>
              <HoldingsIcon className={`h-6 w-6 ${holdingsTrendColor}`} />
            </div>
          </CardContent>
        </Card>

        {/* Card 2 – Total Value in BTC */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Value in BTC
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-muted-foreground text-xs">BTC equivalent</p>
                <p className="text-2xl font-semibold">
                  <SensitiveValue>₿ {BTC_VALUE.btc.toFixed(4)}</SensitiveValue>
                </p>
              </div>
              <img src={BTC_IMAGE_URL} alt="Bitcoin" className="h-10 w-10 shrink-0 rounded-full object-contain" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <SensitiveValue>
                  <TrendBadge value={BTC_VALUE.netChange24h} prefix="₿" />
                </SensitiveValue>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <TrendBadge value={BTC_VALUE.percentChange24h} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 3 – Liquidity */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Liquidity
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-muted-foreground text-xs">Total (USDT + USDC)</p>
                <p className="text-2xl font-semibold">
                  <SensitiveValue>
                    $
                    {LIQUIDITY.total.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </SensitiveValue>
                </p>
              </div>
              <div className="relative h-10 w-[68px] shrink-0" aria-label="USDT and USDC">
                <img
                  src={USDC_IMAGE_URL}
                  alt="USDC"
                  className="absolute top-0 right-0 h-10 w-10 rounded-full object-contain opacity-70"
                />
                <img
                  src={USDT_IMAGE_URL}
                  alt="USDT"
                  className="absolute top-0 left-0 z-10 h-10 w-10 rounded-full object-contain"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <SensitiveValue>
                  <TrendBadge value={LIQUIDITY.netChange24h} prefix="$" />
                </SensitiveValue>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <TrendBadge value={LIQUIDITY.percentChange24h} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 4 – Top Gainer 24h */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Top Gainer 24h
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <img src={TOP_GAINER.imageUrl} alt={TOP_GAINER.name} className="h-10 w-10 rounded-full" />
              <div>
                <p className="leading-tight font-semibold">{TOP_GAINER.name}</p>
                <p className="text-muted-foreground text-xs">{TOP_GAINER.ticker}</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <TrendBadge value={TOP_GAINER.netChange24h} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <TrendBadge value={TOP_GAINER.percentChange24h} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <DailyBalanceChart />
      <DailyBtcBalanceChart />

      {/* Distribution row */}
      <div className="flex flex-col gap-6 xl:flex-row">
        <DistributionChart title="Crypto Distribution" data={CRYPTO_DISTRIBUTION} />
        <DistributionChart title="Platform Distribution" data={PLATFORM_DISTRIBUTION} />
      </div>
    </div>
  );
};
