import { useEffect, useState } from 'react';
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { useGetDatesBalance } from '@/modules/portfolio/hooks/useGetDatesBalance.ts';
import { formatDate } from '@/shared/utils/utils.ts';
import { getTrend } from '@/shared/hooks/useTrend';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton.tsx';
import { RANGE_LABELS, RANGE_TO_DATE_RANGE, type RangeKey, RANGES } from '@/shared/types/date-range.ts';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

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

export function DatesBalanceChart() {
  const [range, setRange] = useState<RangeKey>('1W');
  const [isSmallScreen, setIsSmallScreen] = useState(() => window.innerWidth < 1536);
  const isBalanceHidden = usePrivacyMode((state) => state.isHidden);

  useEffect(() => {
    const handler = () => setIsSmallScreen(window.innerWidth < 1536);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  const { data: response, isLoading, error } = useGetDatesBalance(RANGE_TO_DATE_RANGE[range]);
  const balances = response?.balances ?? [];
  const chartData = balances.map((d) => ({
    label: formatDate(d.date),
    balance: parseFloat(d.balance),
  }));
  const absoluteChange = response?.absoluteChange ?? '0';
  const percentChange = response?.percentChange ?? 0;
  const { trend, trendColor } = getTrend(percentChange);

  return (
    <Card role="group" aria-label="Portfolio balance history" className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-foreground text-base font-semibold">{RANGE_LABELS[range]}</CardTitle>
          {isLoading && <Skeleton className="h-5 w-24" />}
          {!isLoading && trend != null && (
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              {trend === 'up' && <TrendingUp className="h-4 w-4" />}
              {trend === 'down' && <TrendingDown className="h-4 w-4" />}
              <SensitiveValue>
                {trend === 'up' ? '+' : ''}$
                {Math.abs(Number(absoluteChange)).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </SensitiveValue>
              <span className="text-xs opacity-75">
                ({trend === 'up' ? '+' : ''}
                {percentChange.toFixed(2)}%)
              </span>
            </span>
          )}
        </div>

        {/* Mobile: combobox */}
        <div className="md:hidden">
          <Select value={range} onValueChange={(value) => setRange(value as RangeKey)}>
            <SelectTrigger aria-label="Balance history date range" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((rangeKey) => (
                <SelectItem key={rangeKey} value={rangeKey}>
                  {RANGE_LABELS[rangeKey].replace('Balance - ', '')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Desktop: buttons */}
        <div role="group" aria-label="Balance history range" className="hidden gap-2 md:flex">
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
        {!isLoading && !error && (!response || response.balances.length === 0) && (
          <div className="flex h-96 items-center justify-center">
            <p className="text-muted-foreground text-sm">
              Not enough data for this time range. Try selecting a different range.
            </p>
          </div>
        )}
        {!isLoading && !error && response && response.balances.length > 0 && (
          <ChartContainer config={chartConfig} className="h-96 w-full">
            <AreaChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis
                dataKey="label"
                hide={isSmallScreen}
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={{ stroke: 'var(--color-border)' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => (isBalanceHidden ? '••••••' : `$${(v / 1000).toFixed(1)}k`)}
                width={56}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#60a5fa"
                strokeWidth={2}
                fill="url(#balanceGradient)"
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
