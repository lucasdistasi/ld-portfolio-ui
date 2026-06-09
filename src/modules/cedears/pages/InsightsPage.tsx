import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { DailyArsBalanceChart } from '@/modules/cedears/components/DailyArsBalanceChart';
import { DailyUsdBalanceChart } from '@/modules/cedears/components/DailyUsdBalanceChart';
import {
  DistributionChart,
  type DistributionEntry,
} from '@/modules/crypto/components/DistributionChart';

// ── mock data ────────────────────────────────────────────────────────────────
const TOTAL_ARS = {
  balance: 8_450_230,
  netChange24h: 124_800,
  percentChange24h: 1.5,
};

const TOTAL_USD = {
  balance: 8_200,
  netChange24h: -95.5,
  percentChange24h: -1.15,
};

const TOP_GAINER_ARS = {
  name: 'MercadoLibre',
  ticker: 'MELI',
  netChange24h: 320_500,
  percentChange24h: 5.2,
};

const TOP_GAINER_USD = {
  name: 'NVIDIA',
  ticker: 'NVDA',
  netChange24h: 124.5,
  percentChange24h: 3.8,
};

const CEDEARS_DISTRIBUTION: DistributionEntry[] = [
  { name: 'AAPL', value: 18, color: '#60a5fa' },
  { name: 'MSFT', value: 15, color: '#a78bfa' },
  { name: 'AMZN', value: 12, color: '#f59e0b' },
  { name: 'GOOGL', value: 10, color: '#34d399' },
  { name: 'META', value: 9, color: '#fb923c' },
  { name: 'TSLA', value: 8, color: '#f472b6' },
  { name: 'NVDA', value: 7, color: '#38bdf8' },
  { name: 'MELI', value: 6, color: '#fbbf24' },
  { name: 'BABA', value: 5, color: '#e879f9' },
  { name: 'BRK.B', value: 4, color: '#2dd4bf' },
  { name: 'Others', value: 6, color: '#94a3b8' },
];

const BROKERS_DISTRIBUTION: DistributionEntry[] = [
  { name: 'Balanz', value: 38, color: '#60a5fa' },
  { name: 'IOL', value: 27, color: '#34d399' },
  { name: 'Comafi', value: 15, color: '#f59e0b' },
  { name: 'SBS', value: 11, color: '#a78bfa' },
  { name: 'Bull Market', value: 9, color: '#fb923c' },
];
// ─────────────────────────────────────────────────────────────────────────────

function TrendBadge({
  value,
  prefix = '',
}: {
  value: number;
  prefix?: string;
}) {
  const positive = value >= 0;
  const color = positive ? 'text-emerald-400' : 'text-red-400';
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
      <Icon className="h-4 w-4" />
      {positive ? '+' : ''}
      {prefix}
      {Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
    </span>
  );
}

function TrendBadgeArs({ value }: { value: number }) {
  const positive = value >= 0;
  const color = positive ? 'text-emerald-400' : 'text-red-400';
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
      <Icon className="h-4 w-4" />
      {positive ? '+' : ''}ARS{' '}
      {Math.abs(value).toLocaleString('es-AR', { maximumFractionDigits: 0 })}
    </span>
  );
}

export const InsightsPage = () => {
  const arsPositive = TOTAL_ARS.percentChange24h >= 0;
  const arsTrendColor = arsPositive ? 'text-emerald-400' : 'text-red-400';
  const ArsIcon = arsPositive ? TrendingUp : TrendingDown;

  const usdPositive = TOTAL_USD.percentChange24h >= 0;
  const usdTrendColor = usdPositive ? 'text-emerald-400' : 'text-red-400';
  const UsdIcon = usdPositive ? TrendingUp : TrendingDown;

  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">
        CEDEARS Portfolio
      </h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 – Total ARS Balance */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Total ARS Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="text-2xl font-semibold">
                ARS{' '}
                {TOTAL_ARS.balance.toLocaleString('es-AR', {
                  maximumFractionDigits: 0,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net 24h</p>
                <p className={`text-sm font-medium ${arsTrendColor}`}>
                  {TOTAL_ARS.netChange24h >= 0 ? '+' : ''}ARS{' '}
                  {Math.abs(TOTAL_ARS.netChange24h).toLocaleString('es-AR', {
                    maximumFractionDigits: 0,
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">% 24h</p>
                <p className={`text-sm font-medium ${arsTrendColor}`}>
                  {TOTAL_ARS.percentChange24h >= 0 ? '+' : ''}
                  {TOTAL_ARS.percentChange24h.toFixed(2)}%
                </p>
              </div>
              <ArsIcon className={`h-6 w-6 ${arsTrendColor}`} />
            </div>
          </CardContent>
        </Card>

        {/* Card 2 – Total USD Balance */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Total USD Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="text-2xl font-semibold">
                $
                {TOTAL_USD.balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net 24h</p>
                <p className={`text-sm font-medium ${usdTrendColor}`}>
                  {TOTAL_USD.netChange24h >= 0 ? '+' : ''}$
                  {Math.abs(TOTAL_USD.netChange24h).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">% 24h</p>
                <p className={`text-sm font-medium ${usdTrendColor}`}>
                  {TOTAL_USD.percentChange24h >= 0 ? '+' : ''}
                  {TOTAL_USD.percentChange24h.toFixed(2)}%
                </p>
              </div>
              <UsdIcon className={`h-6 w-6 ${usdTrendColor}`} />
            </div>
          </CardContent>
        </Card>

        {/* Card 3 – Top Gainer ARS */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Top Gainer 24h (ARS)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="font-semibold leading-tight">
                {TOP_GAINER_ARS.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {TOP_GAINER_ARS.ticker}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net 24h</p>
                <TrendBadgeArs value={TOP_GAINER_ARS.netChange24h} />
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">% 24h</p>
                <TrendBadge value={TOP_GAINER_ARS.percentChange24h} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 4 – Top Gainer USD */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Top Gainer 24h (USD)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="font-semibold leading-tight">
                {TOP_GAINER_USD.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {TOP_GAINER_USD.ticker}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net 24h</p>
                <TrendBadge value={TOP_GAINER_USD.netChange24h} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">% 24h</p>
                <TrendBadge value={TOP_GAINER_USD.percentChange24h} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <DailyArsBalanceChart />
      <DailyUsdBalanceChart />

      {/* Distribution row */}
      <div className="flex flex-col gap-6 xl:flex-row">
        <DistributionChart
          title="CEDEARs Distribution"
          data={CEDEARS_DISTRIBUTION}
        />
        <DistributionChart
          title="Brokers Distribution"
          data={BROKERS_DISTRIBUTION}
        />
      </div>
    </div>
  );
};
