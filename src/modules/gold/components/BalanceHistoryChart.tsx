import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';

import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { type RangeKey, RANGES, RANGE_TO_DATE_RANGE, RANGE_LABELS } from '@/shared/types/date-range';
import { getTrend } from '@/shared/hooks/useTrend';
import { useGetBalanceHistory } from '@/modules/gold/hooks/useGetBalanceHistory';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

const ACCENT = '#f59e0b';
const chartConfig = { balance: { label: 'Balance', color: ACCENT } };

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;

  const item = payload[0];

  if (!item) return null;

  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground mb-1 text-xs">{label}</p>
      <p className="text-sm font-semibold" style={{ color: ACCENT }}>
        <SensitiveValue>${Number(item.value).toLocaleString('en-US', { minimumFractionDigits: 2 })}</SensitiveValue>
      </p>
    </div>
  );
}

export const BalanceHistoryChart = () => {
  const [range, setRange] = useState<RangeKey>('1W');
  const dateRange = RANGE_TO_DATE_RANGE[range];
  const { data, isLoading, error } = useGetBalanceHistory(dateRange);
  const isBalanceHidden = usePrivacyMode((state) => state.isHidden);

  const percentageChange = data?.percentageChange;
  const absoluteChange = data?.absoluteChange;
  const { trend, trendColor } = getTrend(percentageChange);

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-foreground text-base font-semibold">{RANGE_LABELS[range]}</CardTitle>
          {trend != null ? (
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              {trend === 'up' && <TrendingUp className="h-4 w-4" />}
              {trend === 'down' && <TrendingDown className="h-4 w-4" />}
              <SensitiveValue>
                {trend === 'up' ? '+' : ''}
                {absoluteChange != null
                  ? `$${Number(absoluteChange).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : ''}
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
            <SelectTrigger aria-label="Balance history range" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r} value={r}>
                  {RANGE_LABELS[r].replace('Balance - ', '')}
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
                  ? 'bg-amber-500 text-white hover:bg-amber-600'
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
          <ChartContainer config={chartConfig} className="h-96 w-full">
            <AreaChart
              data={data.balances.map((b) => ({ date: b.date, balance: Number(b.balance) }))}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ACCENT} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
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
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                }}
              />
              <YAxis
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => (isBalanceHidden ? '••••••' : `$${(v / 1_000).toFixed(1)}k`)}
                width={56}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey="balance"
                stroke={ACCENT}
                strokeWidth={2}
                fill="url(#goldGradient)"
                dot={false}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
};
