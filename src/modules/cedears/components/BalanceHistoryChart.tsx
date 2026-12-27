import { useState } from 'react';
import { CartesianGrid, Area, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { type RangeKey, RANGES, RANGE_TO_DATE_RANGE } from '@/shared/types/date-range.ts';
import { getTrend } from '@/shared/hooks/useTrend';
import { useGetBalanceHistory } from '@/modules/cedears/hooks/useGetBalanceHistory';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

type BalanceCurrency = 'ARS' | 'USD';

interface Props {
  currency: BalanceCurrency;
}

const CURRENCY_CONFIG = {
  ARS: {
    accent: '#60a5fa',
    activeButtonClass: 'bg-blue-600 text-white hover:bg-blue-700',
    gradientId: 'arsGradient',
    rangeLabelPrefix: 'ARS ',
    dateLocale: 'es-AR',
    balanceField: 'ars' as const,
    changeField: 'arsChange' as const,
    priceDiffField: 'arsDifference' as const,
    prefix: 'ARS ',
    yAxisFormatter: (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${(v / 1_000).toFixed(0)}k`),
    formatAmount: (v: number) => v.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  },
  USD: {
    accent: '#34d399',
    activeButtonClass: 'bg-emerald-600 text-white hover:bg-emerald-700',
    gradientId: 'usdCedearsGradient',
    rangeLabelPrefix: 'USD ',
    dateLocale: 'en-US',
    balanceField: 'usd' as const,
    changeField: 'usdChange' as const,
    priceDiffField: 'usdDifference' as const,
    prefix: '$',
    yAxisFormatter: (v: number) => `$${(v / 1_000).toFixed(1)}k`,
    formatAmount: (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  },
} as const;

const RANGE_LABELS: Record<RangeKey, (prefix: string) => string> = {
  '1D': (p) => `${p}Balance — Last 24 Hours`,
  '3D': (p) => `${p}Balance — Last 3 Days`,
  '1W': (p) => `${p}Balance — Last Week`,
  '1M': (p) => `${p}Balance — Last Month`,
  '3M': (p) => `${p}Balance — Last 3 Months`,
  '6M': (p) => `${p}Balance — Last 6 Months`,
  '1Y': (p) => `${p}Balance — Last Year`,
  ALL: (p) => `${p}Balance — All Time`,
};

function ChartTooltipInner({
  active,
  payload,
  label,
  currency,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  currency: BalanceCurrency;
}) {
  if (!active || !payload?.length) return null;

  const item = payload[0];

  if (!item) return null;

  const cfg = CURRENCY_CONFIG[currency];

  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground mb-1 text-xs">{label}</p>
      <p className="text-sm font-semibold" style={{ color: cfg.accent }}>
        <SensitiveValue>
          {cfg.prefix}
          {cfg.formatAmount(Number(item.value))}
        </SensitiveValue>
      </p>
    </div>
  );
}

export function BalanceHistoryChart({ currency }: Props) {
  const config = CURRENCY_CONFIG[currency];
  const [range, setRange] = useState<RangeKey>('1W');
  const dateRange = RANGE_TO_DATE_RANGE[range];
  const { data, isLoading, error } = useGetBalanceHistory(dateRange);
  const isBalanceHidden = usePrivacyMode((state) => state.isHidden);

  const percentageChange = data?.change?.[config.changeField];
  const absoluteChange = data?.priceDifference?.[config.priceDiffField];
  const { trend, trendColor } = getTrend(percentageChange);

  return (
    <Card
      role="group"
      aria-label={`${currency} balance history`}
      className="bg-card border-border text-card-foreground"
    >
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-foreground text-base font-semibold">
            {RANGE_LABELS[range](config.rangeLabelPrefix)}
          </CardTitle>
          {trend != null ? (
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              {trend === 'up' && <TrendingUp className="h-4 w-4" />}
              {trend === 'down' && <TrendingDown className="h-4 w-4" />}
              <SensitiveValue>
                {trend === 'up' ? '+' : ''}
                {config.prefix}
                {absoluteChange != null ? config.formatAmount(Math.abs(Number(absoluteChange))) : ''}
              </SensitiveValue>
              <span className="text-xs opacity-75">
                ({trend === 'up' ? '+' : ''}
                {percentageChange?.toFixed(2)}%)
              </span>
            </span>
          ) : null}
        </div>

        <div className="md:hidden">
          <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r} value={r}>
                  {RANGE_LABELS[r](config.rangeLabelPrefix).replace(config.rangeLabelPrefix, '')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="hidden gap-2 md:flex">
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? 'default' : 'ghost'}
              className={
                range === r
                  ? config.activeButtonClass
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }
              onClick={() => setRange(r)}
            >
              {r}
            </Button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="pt-2">
        {isLoading && <Skeleton className="h-96 w-full" />}
        {!isLoading && error && (
          <div className="flex h-96 items-center justify-center">
            <p className="text-sm text-red-400">Error retrieving data</p>
          </div>
        )}
        {!isLoading && !error && (!data || !Array.isArray(data.balances) || data.balances.length === 0) && (
          <div className="flex h-96 items-center justify-center">
            <p className="text-muted-foreground text-sm">
              Not enough data for this time range. Try selecting a different range.
            </p>
          </div>
        )}
        {!isLoading && !error && data && Array.isArray(data.balances) && data.balances.length > 0 && (
          <ChartContainer
            config={{ balance: { label: `${currency} Balance`, color: config.accent } }}
            className="h-96 w-full"
          >
            <AreaChart
              data={data.balances.map((b) => ({ date: b.date, balance: Number(b.balance[config.balanceField]) }))}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={config.gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={config.accent} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={config.accent} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="date"
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
                tickFormatter={(value: string) => {
                  const [y, m, d] = value.split('-');
                  const date = new Date(+y, +m - 1, +d);
                  return date.toLocaleDateString(config.dateLocale, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });
                }}
              />
              <YAxis
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value: number) => (isBalanceHidden ? '••••••' : config.yAxisFormatter(value))}
                width={56}
              />
              <Tooltip content={<ChartTooltipInner currency={currency} />} />
              <Area
                type="monotone"
                dataKey="balance"
                stroke={config.accent}
                strokeWidth={2}
                fill={`url(#${config.gradientId})`}
                dot={false}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
