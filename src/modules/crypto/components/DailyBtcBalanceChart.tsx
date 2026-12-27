import { useState } from 'react';
import { CartesianGrid, Area, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { RANGE_TO_DATE_RANGE, type RangeKey, RANGES } from '@/shared/types/date-range.ts';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';
import { useGetCryptoBtcDatesBalance } from '@/modules/crypto/hooks/useGetCryptoBtcDatesBalance.ts';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton.tsx';
import { getErrorProps } from '@/shared/utils/getErrorProps';
import { formatDate } from '@/shared/utils/utils.ts';

const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'BTC Balance - Last 24 Hours',
  '3D': 'BTC Balance - Last 3 Days',
  '1W': 'BTC Balance - Last Week',
  '1M': 'BTC Balance - Last Month',
  '3M': 'BTC Balance - Last 3 Months',
  '6M': 'BTC Balance - Last 6 Months',
  '1Y': 'BTC Balance - Last Year',
  ALL: 'BTC Balance - All Time',
};

const chartConfig = {
  btc: { label: 'BTC', color: '#f59e0b' },
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number | null }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length || payload[0].value === null || payload[0].value === undefined) return null;
  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground mb-1 text-xs">{label}</p>
      <p className="text-sm font-semibold text-amber-400">
        <SensitiveValue>₿ {Number(payload[0].value).toFixed(4)}</SensitiveValue>
      </p>
    </div>
  );
}

export function DailyBtcBalanceChart() {
  const [range, setRange] = useState<RangeKey>('1W');
  const {
    data: response,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetCryptoBtcDatesBalance(RANGE_TO_DATE_RANGE[range]);
  const data = (response?.balances ?? []).flatMap(({ date, balance }) =>
    balance === null ? [] : [{ label: formatDate(date), btc: Number(balance) }],
  );
  const hasValuedData = data.length > 0;
  const isPrivacyModeEnabled = usePrivacyMode((state) => state.isHidden);

  const absoluteChange =
    response?.absoluteChange === null || response?.absoluteChange === undefined
      ? null
      : Number(response.absoluteChange);
  const errorMessage = error ? getErrorProps(error).detail : null;
  const positive = absoluteChange !== null && absoluteChange >= 0;
  const TrendIcon = positive ? TrendingUp : TrendingDown;
  const trendColor = positive ? 'text-emerald-400' : 'text-red-400';

  return (
    <Card role="group" aria-label="Crypto BTC balance history" className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-foreground text-base font-semibold">{RANGE_LABELS[range]}</CardTitle>
          {isLoading && <Skeleton className="h-5 w-28" />}
          {!isLoading && hasValuedData && absoluteChange !== null && (
            <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
              <TrendIcon className="h-4 w-4" />
              <SensitiveValue>
                {positive ? '+' : ''}₿{Math.abs(absoluteChange).toFixed(4)}
              </SensitiveValue>
              {response?.percentageChange !== null && response?.percentageChange !== undefined && (
                <span className="text-xs opacity-75">
                  ({positive ? '+' : ''}
                  {response.percentageChange.toFixed(2)}%)
                </span>
              )}
            </span>
          )}
        </div>

        <div className="md:hidden">
          <Select value={range} onValueChange={(value) => setRange(value as RangeKey)}>
            <SelectTrigger aria-label="Crypto BTC balance history date range" className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r} value={r}>
                  {RANGE_LABELS[r].replace('BTC Balance - ', '')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div role="group" aria-label="Crypto BTC balance history range" className="hidden gap-2 md:flex">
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
          <div role="alert" className="flex h-96 flex-col items-center justify-center gap-3">
            <p className="text-sm font-medium text-red-400">
              {errorMessage ?? 'Unable to load BTC balance history. Please try again.'}
            </p>
            <Button onClick={() => void refetch()} disabled={isFetching}>
              {isFetching ? 'Retrying…' : 'Retry'}
            </Button>
          </div>
        )}
        {!isLoading && !error && !hasValuedData && (
          <div className="flex h-96 items-center justify-center">
            <p className="text-muted-foreground text-center text-sm">
              Not enough valued BTC history for this time range. Try selecting a different range.
            </p>
          </div>
        )}
        {!isLoading && !error && hasValuedData && (
          <ChartContainer config={chartConfig} className="h-96 w-full">
            <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="btcBalanceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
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
                tickFormatter={(value: number) => (isPrivacyModeEnabled ? '••••••' : `₿${value.toFixed(3)}`)}
                width={64}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="btc"
                stroke="#f59e0b"
                strokeWidth={2}
                fill="url(#btcBalanceGradient)"
                dot={false}
                activeDot={{ r: 5 }}
                connectNulls={false}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
