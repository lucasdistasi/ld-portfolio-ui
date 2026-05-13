import { useState } from 'react';
import {
  CartesianGrid,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card';
import { Button } from '@/shadcn/components/ui/button';
import { ChartContainer } from '@/shadcn/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shadcn/components/ui/select';

type RangeKey = '1D' | '3D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

interface DataPoint {
  label: string;
  balance: number;
}

const MOCK_DATA: Record<RangeKey, DataPoint[]> = {
  '1D': [
    { label: '00:00', balance: 38400 },
    { label: '04:00', balance: 44200 },
    { label: '08:00', balance: 39800 },
    { label: '12:00', balance: 47500 },
    { label: '16:00', balance: 35100 },
    { label: '20:00', balance: 51200 },
    { label: '23:59', balance: 42350 },
  ],
  '3D': [
    { label: 'Day 1 AM', balance: 52000 },
    { label: 'Day 1 PM', balance: 34500 },
    { label: 'Day 2 AM', balance: 61200 },
    { label: 'Day 2 PM', balance: 29800 },
    { label: 'Day 3 AM', balance: 55400 },
    { label: 'Day 3 PM', balance: 42350 },
  ],
  '1W': [
    { label: 'Mon', balance: 55000 },
    { label: 'Tue', balance: 31200 },
    { label: 'Wed', balance: 67400 },
    { label: 'Thu', balance: 28900 },
    { label: 'Fri', balance: 59800 },
    { label: 'Sat', balance: 38100 },
    { label: 'Sun', balance: 42350 },
  ],
  '1M': [
    { label: 'Apr 9', balance: 33000 },
    { label: 'Apr 13', balance: 48500 },
    { label: 'Apr 17', balance: 29800 },
    { label: 'Apr 21', balance: 61200 },
    { label: 'Apr 25', balance: 38700 },
    { label: 'Apr 29', balance: 54100 },
    { label: 'May 3', balance: 31500 },
    { label: 'May 7', balance: 42350 },
  ],
  '3M': [
    { label: 'Feb', balance: 28000 },
    { label: 'Feb W2', balance: 44000 },
    { label: 'Feb W3', balance: 32000 },
    { label: 'Feb W4', balance: 51000 },
    { label: 'Mar W1', balance: 38000 },
    { label: 'Mar W2', balance: 62000 },
    { label: 'Mar W3', balance: 29000 },
    { label: 'Mar W4', balance: 55000 },
    { label: 'Apr W1', balance: 36000 },
    { label: 'Apr W2', balance: 47000 },
    { label: 'Apr W3', balance: 31000 },
    { label: 'May', balance: 42350 },
  ],
  '6M': [
    { label: 'Nov', balance: 21000 },
    { label: 'Dec', balance: 35000 },
    { label: 'Jan', balance: 28000 },
    { label: 'Feb', balance: 48000 },
    { label: 'Mar', balance: 39000 },
    { label: 'Apr', balance: 61000 },
    { label: 'May', balance: 42350 },
  ],
  '1Y': [
    { label: 'May 25', balance: 15000 },
    { label: 'Jun 25', balance: 22000 },
    { label: 'Jul 25', balance: 18000 },
    { label: 'Aug 25', balance: 31000 },
    { label: 'Sep 25', balance: 25000 },
    { label: 'Oct 25', balance: 42000 },
    { label: 'Nov 25', balance: 33000 },
    { label: 'Dec 25', balance: 51000 },
    { label: 'Jan 26', balance: 38000 },
    { label: 'Feb 26', balance: 56000 },
    { label: 'Mar 26', balance: 41000 },
    { label: 'Apr 26', balance: 63000 },
    { label: 'May 26', balance: 42350 },
  ],
  ALL: [
    { label: '2021', balance: 5000 },
    { label: 'Q2 21', balance: 18000 },
    { label: 'Q3 21', balance: 11000 },
    { label: 'Q4 21', balance: 34000 },
    { label: '2022', balance: 22000 },
    { label: 'Q2 22', balance: 9000 },
    { label: 'Q3 22', balance: 14000 },
    { label: 'Q4 22', balance: 8000 },
    { label: '2023', balance: 19000 },
    { label: 'Q2 23', balance: 31000 },
    { label: 'Q3 23', balance: 24000 },
    { label: 'Q4 23', balance: 45000 },
    { label: '2024', balance: 38000 },
    { label: 'Q2 24', balance: 57000 },
    { label: 'Q3 24', balance: 43000 },
    { label: 'Q4 24', balance: 61000 },
    { label: '2025', balance: 48000 },
    { label: 'Q2 25', balance: 35000 },
    { label: 'Q3 25', balance: 52000 },
    { label: 'Q4 25', balance: 67000 },
    { label: '2026', balance: 42350 },
  ],
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-semibold text-blue-400">
        $
        {Number(payload[0].value).toLocaleString('en-US', {
          minimumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}

const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'Balance - Last 24 Hours',
  '3D': 'Balance - Last 3 Days',
  '1W': 'Balance - Last Week',
  '1M': 'Balance - Last Month',
  '3M': 'Balance - Last 3 Months',
  '6M': 'Balance - Last 6 Months',
  '1Y': 'Balance - Last Year',
  ALL: 'Balance - All Time',
};

const RANGES: RangeKey[] = ['1D', '3D', '1W', '1M', '3M', '6M', '1Y', 'ALL'];

const chartConfig = {
  balance: {
    label: 'Balance',
    color: '#60a5fa',
  },
};

export function BalanceChart() {
  const [range, setRange] = useState<RangeKey>('1W');
  const data = MOCK_DATA[range];

  const first = data[0];
  const last = data[data.length - 1];
  const net = last.balance - first.balance;
  const pct = (net / first.balance) * 100;
  const positive = net >= 0;
  const TrendIcon = positive ? TrendingUp : TrendingDown;
  const trendColor = positive ? 'text-emerald-400' : 'text-red-400';

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row items-center justify-between pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <CardTitle className="text-base font-semibold text-foreground">
            {RANGE_LABELS[range]}
          </CardTitle>
          <span
            className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}
          >
            <TrendIcon className="h-4 w-4" />
            {positive ? '+' : ''}$
            {Math.abs(net).toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
            <span className="text-xs opacity-75">
              ({positive ? '+' : ''}
              {pct.toFixed(2)}%)
            </span>
          </span>
        </div>

        {/* Low res combobox */}
        <div className="md:hidden">
          <Select
            value={range}
            onValueChange={(value) => setRange(value as RangeKey)}
          >
            <SelectTrigger className="w-36">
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
        <div className="hidden md:flex gap-2">
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? 'default' : 'ghost'}
              className={
                range === r
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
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
          <AreaChart
            data={data}
            margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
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
              tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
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
      </CardContent>
    </Card>
  );
}
