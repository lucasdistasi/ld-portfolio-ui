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
    { label: '00:00', balance: 7_800_000 },
    { label: '04:00', balance: 8_950_000 },
    { label: '08:00', balance: 7_300_000 },
    { label: '12:00', balance: 9_600_000 },
    { label: '16:00', balance: 6_800_000 },
    { label: '20:00', balance: 9_100_000 },
    { label: '23:59', balance: 8_450_230 },
  ],
  '3D': [
    { label: 'Day 1 AM', balance: 9_200_000 },
    { label: 'Day 1 PM', balance: 6_800_000 },
    { label: 'Day 2 AM', balance: 10_500_000 },
    { label: 'Day 2 PM', balance: 5_900_000 },
    { label: 'Day 3 AM', balance: 9_800_000 },
    { label: 'Day 3 PM', balance: 8_450_230 },
  ],
  '1W': [
    { label: 'Mon', balance: 9_400_000 },
    { label: 'Tue', balance: 6_100_000 },
    { label: 'Wed', balance: 11_200_000 },
    { label: 'Thu', balance: 5_400_000 },
    { label: 'Fri', balance: 10_100_000 },
    { label: 'Sat', balance: 7_600_000 },
    { label: 'Sun', balance: 8_450_230 },
  ],
  '1M': [
    { label: 'Apr 9', balance: 6_200_000 },
    { label: 'Apr 13', balance: 8_900_000 },
    { label: 'Apr 17', balance: 5_400_000 },
    { label: 'Apr 21', balance: 11_400_000 },
    { label: 'Apr 25', balance: 7_100_000 },
    { label: 'Apr 29', balance: 10_000_000 },
    { label: 'May 3', balance: 5_900_000 },
    { label: 'May 7', balance: 8_450_230 },
  ],
  '3M': [
    { label: 'Feb', balance: 4_800_000 },
    { label: 'Feb W2', balance: 7_800_000 },
    { label: 'Feb W3', balance: 5_900_000 },
    { label: 'Feb W4', balance: 9_500_000 },
    { label: 'Mar W1', balance: 7_000_000 },
    { label: 'Mar W2', balance: 11_200_000 },
    { label: 'Mar W3', balance: 5_100_000 },
    { label: 'Mar W4', balance: 10_000_000 },
    { label: 'Apr W1', balance: 6_600_000 },
    { label: 'Apr W2', balance: 8_600_000 },
    { label: 'Apr W3', balance: 5_600_000 },
    { label: 'May', balance: 8_450_230 },
  ],
  '6M': [
    { label: 'Nov', balance: 3_800_000 },
    { label: 'Dec', balance: 6_400_000 },
    { label: 'Jan', balance: 5_000_000 },
    { label: 'Feb', balance: 9_000_000 },
    { label: 'Mar', balance: 7_200_000 },
    { label: 'Apr', balance: 11_400_000 },
    { label: 'May', balance: 8_450_230 },
  ],
  '1Y': [
    { label: 'May 25', balance: 2_800_000 },
    { label: 'Jun 25', balance: 4_200_000 },
    { label: 'Jul 25', balance: 3_300_000 },
    { label: 'Aug 25', balance: 5_800_000 },
    { label: 'Sep 25', balance: 4_600_000 },
    { label: 'Oct 25', balance: 7_800_000 },
    { label: 'Nov 25', balance: 6_100_000 },
    { label: 'Dec 25', balance: 9_500_000 },
    { label: 'Jan 26', balance: 7_000_000 },
    { label: 'Feb 26', balance: 10_400_000 },
    { label: 'Mar 26', balance: 7_600_000 },
    { label: 'Apr 26', balance: 11_600_000 },
    { label: 'May 26', balance: 8_450_230 },
  ],
  ALL: [
    { label: '2021', balance: 900_000 },
    { label: 'Q2 21', balance: 3_300_000 },
    { label: 'Q3 21', balance: 2_000_000 },
    { label: 'Q4 21', balance: 6_200_000 },
    { label: '2022', balance: 4_000_000 },
    { label: 'Q2 22', balance: 1_600_000 },
    { label: 'Q3 22', balance: 2_600_000 },
    { label: 'Q4 22', balance: 1_400_000 },
    { label: '2023', balance: 3_500_000 },
    { label: 'Q2 23', balance: 5_700_000 },
    { label: 'Q3 23', balance: 4_400_000 },
    { label: 'Q4 23', balance: 8_300_000 },
    { label: '2024', balance: 7_000_000 },
    { label: 'Q2 24', balance: 10_500_000 },
    { label: 'Q3 24', balance: 7_900_000 },
    { label: 'Q4 24', balance: 11_200_000 },
    { label: '2025', balance: 8_800_000 },
    { label: 'Q2 25', balance: 6_400_000 },
    { label: 'Q3 25', balance: 9_600_000 },
    { label: 'Q4 25', balance: 12_300_000 },
    { label: '2026', balance: 8_450_230 },
  ],
};

const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'ARS Balance — Last 24 Hours',
  '3D': 'ARS Balance — Last 3 Days',
  '1W': 'ARS Balance — Last Week',
  '1M': 'ARS Balance — Last Month',
  '3M': 'ARS Balance — Last 3 Months',
  '6M': 'ARS Balance — Last 6 Months',
  '1Y': 'ARS Balance — Last Year',
  ALL: 'ARS Balance — All Time',
};

const RANGES: RangeKey[] = ['1D', '3D', '1W', '1M', '3M', '6M', '1Y', 'ALL'];

const ACCENT = '#60a5fa'; // blue-400

const chartConfig = {
  balance: { label: 'ARS Balance', color: ACCENT },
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
        ARS{' '}
        {Number(item.value).toLocaleString('es-AR', {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        })}
      </p>
    </div>
  );
}

export function DailyArsBalanceChart() {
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
            {positive ? '+' : ''}ARS{' '}
            {Math.abs(net).toLocaleString('es-AR', {
              maximumFractionDigits: 0,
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
                  {RANGE_LABELS[r].replace('ARS Balance — ', '')}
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
              <linearGradient id="arsGradient" x1="0" y1="0" x2="0" y2="1">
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
              tickFormatter={(v: number) =>
                v >= 1_000_000
                  ? `${(v / 1_000_000).toFixed(1)}M`
                  : `${(v / 1_000).toFixed(0)}k`
              }
              width={56}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="balance"
              stroke={ACCENT}
              strokeWidth={2}
              fill="url(#arsGradient)"
              dot={false}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
