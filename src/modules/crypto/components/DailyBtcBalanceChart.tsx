import { useState } from 'react';
import { CartesianGrid, Area, AreaChart, XAxis, YAxis, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/shadcn/components/ui/select';
import { type RangeKey, RANGES } from '@/shared/types/date-range.ts';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { usePrivacyMode } from '@/shared/hooks/usePrivacyMode';

interface DataPoint {
  label: string;
  btc: number;
}

const MOCK_DATA: Record<RangeKey, DataPoint[]> = {
  '1D': [
    { label: '00:00', btc: 0.2701 },
    { label: '04:00', btc: 0.3114 },
    { label: '08:00', btc: 0.258 },
    { label: '12:00', btc: 0.3302 },
    { label: '16:00', btc: 0.2344 },
    { label: '20:00', btc: 0.316 },
    { label: '23:59', btc: 0.2917 },
  ],
  '3D': [
    { label: 'Day 1 AM', btc: 0.346 },
    { label: 'Day 1 PM', btc: 0.236 },
    { label: 'Day 2 AM', btc: 0.3996 },
    { label: 'Day 2 PM', btc: 0.2013 },
    { label: 'Day 3 AM', btc: 0.3289 },
    { label: 'Day 3 PM', btc: 0.2917 },
  ],
  '1W': [
    { label: 'Mon', btc: 0.3225 },
    { label: 'Tue', btc: 0.2075 },
    { label: 'Wed', btc: 0.4218 },
    { label: 'Thu', btc: 0.1825 },
    { label: 'Fri', btc: 0.3632 },
    { label: 'Sat', btc: 0.258 },
    { label: 'Sun', btc: 0.2917 },
  ],
  '1M': [
    { label: 'Apr 9', btc: 0.2124 },
    { label: 'Apr 13', btc: 0.3019 },
    { label: 'Apr 17', btc: 0.1856 },
    { label: 'Apr 21', btc: 0.387 },
    { label: 'Apr 25', btc: 0.2407 },
    { label: 'Apr 29', btc: 0.3413 },
    { label: 'May 3', btc: 0.2013 },
    { label: 'May 7', btc: 0.2917 },
  ],
  '3M': [
    { label: 'Feb', btc: 0.1652 },
    { label: 'Feb W2', btc: 0.2674 },
    { label: 'Feb W3', btc: 0.1966 },
    { label: 'Feb W4', btc: 0.3225 },
    { label: 'Mar W1', btc: 0.2328 },
    { label: 'Mar W2', btc: 0.3807 },
    { label: 'Mar W3', btc: 0.173 },
    { label: 'Mar W4', btc: 0.3381 },
    { label: 'Apr W1', btc: 0.2233 },
    { label: 'Apr W2', btc: 0.2941 },
    { label: 'Apr W3', btc: 0.1903 },
    { label: 'May', btc: 0.2917 },
  ],
  '6M': [
    { label: 'Nov', btc: 0.1289 },
    { label: 'Dec', btc: 0.2201 },
    { label: 'Jan', btc: 0.1699 },
    { label: 'Feb', btc: 0.3066 },
    { label: 'Mar', btc: 0.2375 },
    { label: 'Apr', btc: 0.3822 },
    { label: 'May', btc: 0.2917 },
  ],
  '1Y': [
    { label: 'May 25', btc: 0.0943 },
    { label: 'Jun 25', btc: 0.1447 },
    { label: 'Jul 25', btc: 0.1116 },
    { label: 'Aug 25', btc: 0.1966 },
    { label: 'Sep 25', btc: 0.1541 },
    { label: 'Oct 25', btc: 0.2673 },
    { label: 'Nov 25', btc: 0.2076 },
    { label: 'Dec 25', btc: 0.3208 },
    { label: 'Jan 26', btc: 0.2375 },
    { label: 'Feb 26', btc: 0.3538 },
    { label: 'Mar 26', btc: 0.258 },
    { label: 'Apr 26', btc: 0.3948 },
    { label: 'May 26', btc: 0.2917 },
  ],
  ALL: [
    { label: '2021', btc: 0.0314 },
    { label: 'Q2 21', btc: 0.1132 },
    { label: 'Q3 21', btc: 0.0692 },
    { label: 'Q4 21', btc: 0.2138 },
    { label: '2022', btc: 0.1383 },
    { label: 'Q2 22', btc: 0.0566 },
    { label: 'Q3 22', btc: 0.088 },
    { label: 'Q4 22', btc: 0.0503 },
    { label: '2023', btc: 0.1195 },
    { label: 'Q2 23', btc: 0.195 },
    { label: 'Q3 23', btc: 0.1509 },
    { label: 'Q4 23', btc: 0.283 },
    { label: '2024', btc: 0.239 },
    { label: 'Q2 24', btc: 0.3586 },
    { label: 'Q3 24', btc: 0.2704 },
    { label: 'Q4 24', btc: 0.3836 },
    { label: '2025', btc: 0.3019 },
    { label: 'Q2 25', btc: 0.2201 },
    { label: 'Q3 25', btc: 0.327 },
    { label: 'Q4 25', btc: 0.4214 },
    { label: '2026', btc: 0.2917 },
  ],
};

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
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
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
  // TODO(frontend): Replace this fixture with GET /v1/insights/btc-dates-balances and wire the range selector.
  const [range, setRange] = useState<RangeKey>('1W');
  const data = MOCK_DATA[range];
  const isPrivacyModeEnabled = usePrivacyMode((state) => state.isHidden);

  const net = data[data.length - 1].btc - data[0].btc;
  const pct = (net / data[0].btc) * 100;
  const positive = net >= 0;
  const TrendIcon = positive ? TrendingUp : TrendingDown;
  const trendColor = positive ? 'text-emerald-400' : 'text-red-400';

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle className="text-foreground text-base font-semibold">{RANGE_LABELS[range]}</CardTitle>
          <span className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}>
            <TrendIcon className="h-4 w-4" />
            <SensitiveValue>
              {positive ? '+' : ''}₿{Math.abs(net).toFixed(4)}
            </SensitiveValue>
            <span className="text-xs opacity-75">
              ({positive ? '+' : ''}
              {pct.toFixed(2)}%)
            </span>
          </span>
        </div>

        <div className="md:hidden">
          <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
            <SelectTrigger className="w-36">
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
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
