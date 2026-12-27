import { useState } from 'react';
import { CartesianGrid, Area, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { RANGE_TO_DATE_RANGE, type RangeKey, RANGES } from '@/shared/types/date-range.ts';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { useGetCryptoDatesBalance } from '@/modules/crypto/hooks/useGetCryptoDatesBalance.ts';
import { getTrend } from '@/shared/hooks/useTrend.ts';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { formatDate } from '@/shared/utils/utils.ts';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton.tsx';

const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'Daily Balance - Last 24 Hours',
  '3D': 'Daily Balance - Last 3 Days',
  '1W': 'Daily Balance - Last Week',
  '1M': 'Daily Balance - Last Month',
  '3M': 'Daily Balance - Last 3 Months',
  '6M': 'Daily Balance - Last 6 Months',
  '1Y': 'Daily Balance - Last Year',
  ALL: 'Daily Balance - All Time',
};

const chartConfig = {
  balance: { label: 'Balance', color: '#60a5fa' },
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground mb-1 text-xs">{label}</p>
      <p className="text-sm font-semibold text-blue-400">
        <SensitiveValue>
          $
          {Number(payload[0].value).toLocaleString('en-US', {
            minimumFractionDigits: 2,
          })}
        </SensitiveValue>
      </p>
    </div>
  );
}

export function DailyBalanceChart() {
  const [range, setRange] = useState<RangeKey>('1W');
  const { data: response, isLoading, error } = useGetCryptoDatesBalance(RANGE_TO_DATE_RANGE[range]);
  const data =
    response?.balances.map((balance) => ({
      label: formatDate(balance.date),
      balance: Number(balance.balance),
    })) ?? [];
  const isPrivacyModeEnabled = usePrivacyMode((state) => state.isHidden);
  const { trend, trendColor } = getTrend(response?.percentageChange);
  const hasData = Boolean(response?.balances.length);

  return (
    <Card role="group" aria-label="Crypto USD balance history" className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-foreground text-base font-semibold">{RANGE_LABELS[range]}</CardTitle>
          {isLoading && <Skeleton className="h-5 w-28" />}
          {!isLoading && response && hasData && trend && (
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              {trend === 'up' && <TrendingUp className="h-4 w-4" />}
              {trend === 'down' && <TrendingDown className="h-4 w-4" />}
              <SensitiveValue>
                {trend === 'up' && '+'}
                {trend === 'down' && '-'}$
                {Math.abs(Number(response.absoluteChange)).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </SensitiveValue>
              <span className="text-xs opacity-75">
                ({trend === 'up' && '+'}
                {response.percentageChange.toFixed(2)}%)
              </span>
            </span>
          )}
        </div>

        <div className="md:hidden">
          <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
            <SelectTrigger aria-label="Crypto USD balance history date range" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r} value={r}>
                  {RANGE_LABELS[r].replace('Daily Balance - ', '')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div role="group" aria-label="Crypto USD balance history range" className="hidden gap-2 md:flex">
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? 'default' : 'ghost'}
              className={
                range === r
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }
              onClick={() => setRange(r)}
              aria-pressed={range === r}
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
            <p role="alert" className="text-sm text-red-400">
              Error retrieving data
            </p>
          </div>
        )}
        {!isLoading && !error && !hasData && (
          <div className="flex h-96 items-center justify-center">
            <p className="text-muted-foreground text-sm">
              Not enough data for this time range. Try selecting a different range.
            </p>
          </div>
        )}
        {!isLoading && !error && hasData && (
          <ChartContainer config={chartConfig} className="h-96 w-full">
            <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="dailyBalanceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="label"
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value: number) => (isPrivacyModeEnabled ? '••••••' : `$${(value / 1000).toFixed(1)}k`)}
                width={56}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#60a5fa"
                strokeWidth={2}
                fill="url(#dailyBalanceGradient)"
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
