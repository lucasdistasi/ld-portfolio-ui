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
    { label: '00:00', balance: 7_500 },
    { label: '04:00', balance: 8_600 },
    { label: '08:00', balance: 7_100 },
    { label: '12:00', balance: 9_200 },
    { label: '16:00', balance: 6_600 },
    { label: '20:00', balance: 8_800 },
    { label: '23:59', balance: 8_200 },
  ],
  '3D': [
    { label: 'Day 1 AM', balance: 8_900 },
    { label: 'Day 1 PM', balance: 6_600 },
    { label: 'Day 2 AM', balance: 10_100 },
    { label: 'Day 2 PM', balance: 5_700 },
    { label: 'Day 3 AM', balance: 9_400 },
    { label: 'Day 3 PM', balance: 8_200 },
  ],
  '1W': [
    { label: 'Mon', balance: 9_100 },
    { label: 'Tue', balance: 5_900 },
    { label: 'Wed', balance: 10_800 },
    { label: 'Thu', balance: 5_200 },
    { label: 'Fri', balance: 9_800 },
    { label: 'Sat', balance: 7_300 },
    { label: 'Sun', balance: 8_200 },
  ],
  '1M': [
    { label: 'Apr 9', balance: 5_900 },
    { label: 'Apr 13', balance: 8_600 },
    { label: 'Apr 17', balance: 5_200 },
    { label: 'Apr 21', balance: 11_000 },
    { label: 'Apr 25', balance: 6_800 },
    { label: 'Apr 29', balance: 9_600 },
    { label: 'May 3', balance: 5_600 },
    { label: 'May 7', balance: 8_200 },
  ],
  '3M': [
    { label: 'Feb', balance: 4_600 },
    { label: 'Feb W2', balance: 7_500 },
    { label: 'Feb W3', balance: 5_600 },
    { label: 'Feb W4', balance: 9_100 },
    { label: 'Mar W1', balance: 6_700 },
    { label: 'Mar W2', balance: 10_800 },
    { label: 'Mar W3', balance: 4_900 },
    { label: 'Mar W4', balance: 9_600 },
    { label: 'Apr W1', balance: 6_300 },
    { label: 'Apr W2', balance: 8_300 },
    { label: 'Apr W3', balance: 5_400 },
    { label: 'May', balance: 8_200 },
  ],
  '6M': [
    { label: 'Nov', balance: 3_600 },
    { label: 'Dec', balance: 6_200 },
    { label: 'Jan', balance: 4_800 },
    { label: 'Feb', balance: 8_700 },
    { label: 'Mar', balance: 6_900 },
    { label: 'Apr', balance: 11_000 },
    { label: 'May', balance: 8_200 },
  ],
  '1Y': [
    { label: 'May 25', balance: 2_700 },
    { label: 'Jun 25', balance: 4_000 },
    { label: 'Jul 25', balance: 3_200 },
    { label: 'Aug 25', balance: 5_600 },
    { label: 'Sep 25', balance: 4_400 },
    { label: 'Oct 25', balance: 7_500 },
    { label: 'Nov 25', balance: 5_900 },
    { label: 'Dec 25', balance: 9_200 },
    { label: 'Jan 26', balance: 6_800 },
    { label: 'Feb 26', balance: 10_100 },
    { label: 'Mar 26', balance: 7_400 },
    { label: 'Apr 26', balance: 11_200 },
    { label: 'May 26', balance: 8_200 },
  ],
  ALL: [
    { label: '2021', balance: 900 },
    { label: 'Q2 21', balance: 3_200 },
    { label: 'Q3 21', balance: 1_900 },
    { label: 'Q4 21', balance: 6_000 },
    { label: '2022', balance: 3_900 },
    { label: 'Q2 22', balance: 1_600 },
    { label: 'Q3 22', balance: 2_500 },
    { label: 'Q4 22', balance: 1_400 },
    { label: '2023', balance: 3_400 },
    { label: 'Q2 23', balance: 5_500 },
    { label: 'Q3 23', balance: 4_300 },
    { label: 'Q4 23', balance: 8_000 },
    { label: '2024', balance: 6_800 },
    { label: 'Q2 24', balance: 10_200 },
    { label: 'Q3 24', balance: 7_700 },
    { label: 'Q4 24', balance: 10_900 },
    { label: '2025', balance: 8_600 },
    { label: 'Q2 25', balance: 6_200 },
    { label: 'Q3 25', balance: 9_300 },
    { label: 'Q4 25', balance: 11_900 },
    { label: '2026', balance: 8_200 },
  ],
};

const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'USD Balance — Last 24 Hours',
  '3D': 'USD Balance — Last 3 Days',
  '1W': 'USD Balance — Last Week',
  '1M': 'USD Balance — Last Month',
  '3M': 'USD Balance — Last 3 Months',
  '6M': 'USD Balance — Last 6 Months',
  '1Y': 'USD Balance — Last Year',
  ALL: 'USD Balance — All Time',
};

const RANGES: RangeKey[] = ['1D', '3D', '1W', '1M', '3M', '6M', '1Y', 'ALL'];

const ACCENT = '#34d399'; // emerald-400

const chartConfig = {
  balance: { label: 'USD Balance', color: ACCENT },
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="text-sm font-semibold" style={{ color: ACCENT }}>
        $
        {Number(item.value).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}

export function DailyUsdBalanceChart() {
  const [range, setRange] = useState<RangeKey>('1W');
  const data = MOCK_DATA[range];

  const first = data[0];
  const last = data[data.length - 1];
  if (!first || !last) return null;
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

        {/* Mobile combobox */}
        <div className="md:hidden">
          <Select value={range} onValueChange={(v) => setRange(v as RangeKey)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {RANGES.map((r) => (
                <SelectItem key={r} value={r}>
                  {RANGE_LABELS[r].replace('USD Balance — ', '')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Desktop buttons */}
        <div className="hidden md:flex gap-2">
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? 'default' : 'ghost'}
              className={
                range === r
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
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
              <linearGradient
                id="usdStocksGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="5%" stopColor={ACCENT} stopOpacity={0.3} />
                <stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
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
              tickFormatter={(v: number) => `$${(v / 1_000).toFixed(1)}k`}
              width={56}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="balance"
              stroke={ACCENT}
              strokeWidth={2}
              fill="url(#usdStocksGradient)"
              dot={false}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
