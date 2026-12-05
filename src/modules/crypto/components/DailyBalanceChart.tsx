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
  balance: number;
}

const MOCK_DATA: Record<RangeKey, DataPoint[]> = {
  '1D': [
    { label: '00:00', balance: 17200 },
    { label: '04:00', balance: 19800 },
    { label: '08:00', balance: 16400 },
    { label: '12:00', balance: 21000 },
    { label: '16:00', balance: 14900 },
    { label: '20:00', balance: 20100 },
    { label: '23:59', balance: 18200 },
  ],
  '3D': [
    { label: 'Day 1 AM', balance: 22000 },
    { label: 'Day 1 PM', balance: 15000 },
    { label: 'Day 2 AM', balance: 25400 },
    { label: 'Day 2 PM', balance: 12800 },
    { label: 'Day 3 AM', balance: 20900 },
    { label: 'Day 3 PM', balance: 18200 },
  ],
  '1W': [
    { label: 'Mon', balance: 20500 },
    { label: 'Tue', balance: 13200 },
    { label: 'Wed', balance: 26800 },
    { label: 'Thu', balance: 11600 },
    { label: 'Fri', balance: 23100 },
    { label: 'Sat', balance: 16400 },
    { label: 'Sun', balance: 18200 },
  ],
  '1M': [
    { label: 'Apr 9', balance: 13500 },
    { label: 'Apr 13', balance: 19200 },
    { label: 'Apr 17', balance: 11800 },
    { label: 'Apr 21', balance: 24600 },
    { label: 'Apr 25', balance: 15300 },
    { label: 'Apr 29', balance: 21700 },
    { label: 'May 3', balance: 12800 },
    { label: 'May 7', balance: 18200 },
  ],
  '3M': [
    { label: 'Feb', balance: 10500 },
    { label: 'Feb W2', balance: 17000 },
    { label: 'Feb W3', balance: 12500 },
    { label: 'Feb W4', balance: 20500 },
    { label: 'Mar W1', balance: 14800 },
    { label: 'Mar W2', balance: 24200 },
    { label: 'Mar W3', balance: 11000 },
    { label: 'Mar W4', balance: 21500 },
    { label: 'Apr W1', balance: 14200 },
    { label: 'Apr W2', balance: 18700 },
    { label: 'Apr W3', balance: 12100 },
    { label: 'May', balance: 18200 },
  ],
  '6M': [
    { label: 'Nov', balance: 8200 },
    { label: 'Dec', balance: 14000 },
    { label: 'Jan', balance: 10800 },
    { label: 'Feb', balance: 19500 },
    { label: 'Mar', balance: 15100 },
    { label: 'Apr', balance: 24300 },
    { label: 'May', balance: 18200 },
  ],
  '1Y': [
    { label: 'May 25', balance: 6000 },
    { label: 'Jun 25', balance: 9200 },
    { label: 'Jul 25', balance: 7100 },
    { label: 'Aug 25', balance: 12500 },
    { label: 'Sep 25', balance: 9800 },
    { label: 'Oct 25', balance: 17000 },
    { label: 'Nov 25', balance: 13200 },
    { label: 'Dec 25', balance: 20400 },
    { label: 'Jan 26', balance: 15100 },
    { label: 'Feb 26', balance: 22500 },
    { label: 'Mar 26', balance: 16400 },
    { label: 'Apr 26', balance: 25100 },
    { label: 'May 26', balance: 18200 },
  ],
  ALL: [
    { label: '2021', balance: 2000 },
    { label: 'Q2 21', balance: 7200 },
    { label: 'Q3 21', balance: 4400 },
    { label: 'Q4 21', balance: 13600 },
    { label: '2022', balance: 8800 },
    { label: 'Q2 22', balance: 3600 },
    { label: 'Q3 22', balance: 5600 },
    { label: 'Q4 22', balance: 3200 },
    { label: '2023', balance: 7600 },
    { label: 'Q2 23', balance: 12400 },
    { label: 'Q3 23', balance: 9600 },
    { label: 'Q4 23', balance: 18000 },
    { label: '2024', balance: 15200 },
    { label: 'Q2 24', balance: 22800 },
    { label: 'Q3 24', balance: 17200 },
    { label: 'Q4 24', balance: 24400 },
    { label: '2025', balance: 19200 },
    { label: 'Q2 25', balance: 14000 },
    { label: 'Q3 25', balance: 20800 },
    { label: 'Q4 25', balance: 26800 },
    { label: '2026', balance: 18200 },
  ],
};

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
  const data = MOCK_DATA[range];
  const isPrivacyModeEnabled = usePrivacyMode((state) => state.isHidden);

  const net = data[data.length - 1].balance - data[0].balance;
  const pct = (net / data[0].balance) * 100;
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
              {positive ? '+' : ''}$
              {Math.abs(net).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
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
                  {RANGE_LABELS[r].replace('Daily Balance - ', '')}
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
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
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
      </CardContent>
    </Card>
  );
}
