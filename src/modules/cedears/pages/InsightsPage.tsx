import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { DailyArsBalanceChart } from '@/modules/cedears/components/DailyArsBalanceChart';
import { DailyUsdBalanceChart } from '@/modules/cedears/components/DailyUsdBalanceChart';
import { DistributionChart, type DistributionEntry } from '@/modules/crypto/components/DistributionChart';
import { BalanceCardsComponent } from '@/modules/cedears/components/BalanceCardsComponent';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle.ts';

// ── mock data ────────────────────────────────────────────────────────────────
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

function TrendBadge({ value, prefix = '' }: { value: number; prefix?: string }) {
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
      {positive ? '+' : ''}ARS {Math.abs(value).toLocaleString('es-AR', { maximumFractionDigits: 0 })}
    </span>
  );
}

export const InsightsPage = () => {
  useDocumentTitle('CEDEARs | Insights');

  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">CEDEARS Portfolio</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <BalanceCardsComponent />

        {/* Card 3 – Top Gainer ARS */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Top Gainer 24h (ARS)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="leading-tight font-semibold">{TOP_GAINER_ARS.name}</p>
              <p className="text-muted-foreground text-xs">{TOP_GAINER_ARS.ticker}</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <TrendBadgeArs value={TOP_GAINER_ARS.netChange24h} />
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <TrendBadge value={TOP_GAINER_ARS.percentChange24h} />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card 4 – Top Gainer USD */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Top Gainer 24h (USD)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="leading-tight font-semibold">{TOP_GAINER_USD.name}</p>
              <p className="text-muted-foreground text-xs">{TOP_GAINER_USD.ticker}</p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <TrendBadge value={TOP_GAINER_USD.netChange24h} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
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
        <DistributionChart title="CEDEARs Distribution" data={CEDEARS_DISTRIBUTION} />
        <DistributionChart title="Brokers Distribution" data={BROKERS_DISTRIBUTION} />
      </div>
    </div>
  );
};
