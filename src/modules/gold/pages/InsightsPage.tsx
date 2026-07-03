import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { AllocationDonut } from '@/modules/gold/components/AllocationDonut.tsx';
import { BalanceHistoryChart } from '@/modules/gold/components/BalanceHistoryChart.tsx';

const TOTAL_BALANCE = {
  balance: 12_450.0,
  netChange24h: 185.3,
  percentChange24h: 1.51,
};

const GOLD_PRICE = {
  pricePerOz: 3_320.45,
  netChange24h: 42.1,
  percentChange24h: 1.28,
};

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

export const InsightsPage = () => {
  const balPositive = TOTAL_BALANCE.percentChange24h >= 0;
  const balTrendColor = balPositive ? 'text-emerald-400' : 'text-red-400';
  const BalIcon = balPositive ? TrendingUp : TrendingDown;

  const pricePositive = GOLD_PRICE.percentChange24h >= 0;
  const priceTrendColor = pricePositive ? 'text-emerald-400' : 'text-red-400';
  const PriceIcon = pricePositive ? TrendingUp : TrendingDown;

  return (
    <div className="space-y-6">
      <h1 className="text-center text-4xl font-bold tracking-tight">Gold Portfolio</h1>

      {/* Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Card 1 – Total Balance */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-muted-foreground text-xs">Balance</p>
              <p className="text-2xl font-semibold">
                $
                {TOTAL_BALANCE.balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <p className={`text-sm font-medium ${balTrendColor}`}>
                  {TOTAL_BALANCE.netChange24h >= 0 ? '+' : ''}$
                  {Math.abs(TOTAL_BALANCE.netChange24h).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <p className={`text-sm font-medium ${balTrendColor}`}>
                  {TOTAL_BALANCE.percentChange24h >= 0 ? '+' : ''}
                  {TOTAL_BALANCE.percentChange24h.toFixed(2)}%
                </p>
              </div>
              <BalIcon className={`h-6 w-6 ${balTrendColor}`} />
            </div>
          </CardContent>
        </Card>

        {/* Card 2 – Gold Price (24k troy oz) */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              24k Gold — Troy Ounce
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-muted-foreground text-xs">Price</p>
              <p className="text-2xl font-semibold">
                $
                {GOLD_PRICE.pricePerOz.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <TrendBadge value={GOLD_PRICE.netChange24h} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <TrendBadge value={GOLD_PRICE.percentChange24h} />
              </div>
              <PriceIcon className={`h-6 w-6 ${priceTrendColor}`} />
            </div>
          </CardContent>
        </Card>
      </div>
      <BalanceHistoryChart />
      <AllocationDonut />
    </div>
  );
};
