import { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shadcn/components/ui/card';
import { TrendingDown, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  PieChart,
  Pie,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/shadcn/components/ui/button';
import { ChartContainer } from '@/shadcn/components/ui/chart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shadcn/components/ui/select';

// ── mock data ────────────────────────────────────────────────────────────────
const TOTAL_BALANCE = {
  balance: 12_450.0,
  netChange24h: 185.3,
  percentChange24h: 1.51,
};

const GOLD_PRICE = {
  pricePerOz: 3_320.45,
  netChange24h: 42.1,
  percentChange24h: 1.28,
};

const ALLOCATION_DATA = [
  { name: 'Bars', value: 65, color: '#f59e0b', fill: '#f59e0b' },
  { name: 'Coins', value: 35, color: '#fbbf24', fill: '#fbbf24' },
];

const allocationConfig = {
  Bars: { label: 'Bars', color: '#f59e0b' },
  Coins: { label: 'Coins', color: '#fbbf24' },
};

type RangeKey = '1D' | '3D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

interface DataPoint {
  label: string;
  balance: number;
}

const CHART_DATA: Record<RangeKey, DataPoint[]> = {
  '1D': [
    { label: '00:00', balance: 11_800 },
    { label: '04:00', balance: 12_600 },
    { label: '08:00', balance: 11_400 },
    { label: '12:00', balance: 13_100 },
    { label: '16:00', balance: 10_900 },
    { label: '20:00', balance: 12_800 },
    { label: '23:59', balance: 12_450 },
  ],
  '3D': [
    { label: 'Day 1 AM', balance: 13_200 },
    { label: 'Day 1 PM', balance: 10_600 },
    { label: 'Day 2 AM', balance: 14_100 },
    { label: 'Day 2 PM', balance: 9_800 },
    { label: 'Day 3 AM', balance: 13_500 },
    { label: 'Day 3 PM', balance: 12_450 },
  ],
  '1W': [
    { label: 'Mon', balance: 13_400 },
    { label: 'Tue', balance: 10_100 },
    { label: 'Wed', balance: 14_800 },
    { label: 'Thu', balance: 9_600 },
    { label: 'Fri', balance: 13_900 },
    { label: 'Sat', balance: 11_200 },
    { label: 'Sun', balance: 12_450 },
  ],
  '1M': [
    { label: 'Apr 9', balance: 9_800 },
    { label: 'Apr 13', balance: 12_400 },
    { label: 'Apr 17', balance: 8_600 },
    { label: 'Apr 21', balance: 14_200 },
    { label: 'Apr 25', balance: 10_400 },
    { label: 'Apr 29', balance: 13_600 },
    { label: 'May 3', balance: 9_200 },
    { label: 'May 7', balance: 12_450 },
  ],
  '3M': [
    { label: 'Feb', balance: 7_400 },
    { label: 'Feb W2', balance: 10_800 },
    { label: 'Feb W3', balance: 8_400 },
    { label: 'Feb W4', balance: 12_600 },
    { label: 'Mar W1', balance: 9_600 },
    { label: 'Mar W2', balance: 14_200 },
    { label: 'Mar W3', balance: 7_800 },
    { label: 'Mar W4', balance: 13_400 },
    { label: 'Apr W1', balance: 9_000 },
    { label: 'Apr W2', balance: 11_800 },
    { label: 'Apr W3', balance: 8_200 },
    { label: 'May', balance: 12_450 },
  ],
  '6M': [
    { label: 'Nov', balance: 5_600 },
    { label: 'Dec', balance: 8_400 },
    { label: 'Jan', balance: 7_000 },
    { label: 'Feb', balance: 11_200 },
    { label: 'Mar', balance: 9_200 },
    { label: 'Apr', balance: 14_400 },
    { label: 'May', balance: 12_450 },
  ],
  '1Y': [
    { label: 'May 25', balance: 4_200 },
    { label: 'Jun 25', balance: 6_000 },
    { label: 'Jul 25', balance: 5_000 },
    { label: 'Aug 25', balance: 7_800 },
    { label: 'Sep 25', balance: 6_400 },
    { label: 'Oct 25', balance: 10_200 },
    { label: 'Nov 25', balance: 8_200 },
    { label: 'Dec 25', balance: 12_600 },
    { label: 'Jan 26', balance: 9_400 },
    { label: 'Feb 26', balance: 13_600 },
    { label: 'Mar 26', balance: 10_200 },
    { label: 'Apr 26', balance: 14_800 },
    { label: 'May 26', balance: 12_450 },
  ],
  ALL: [
    { label: '2021', balance: 1_800 },
    { label: 'Q2 21', balance: 4_600 },
    { label: 'Q3 21', balance: 3_000 },
    { label: 'Q4 21', balance: 7_200 },
    { label: '2022', balance: 5_200 },
    { label: 'Q2 22', balance: 2_400 },
    { label: 'Q3 22', balance: 3_600 },
    { label: 'Q4 22', balance: 2_000 },
    { label: '2023', balance: 4_800 },
    { label: 'Q2 23', balance: 7_600 },
    { label: 'Q3 23', balance: 6_000 },
    { label: 'Q4 23', balance: 10_400 },
    { label: '2024', balance: 8_400 },
    { label: 'Q2 24', balance: 12_800 },
    { label: 'Q3 24', balance: 9_800 },
    { label: 'Q4 24', balance: 13_600 },
    { label: '2025', balance: 10_800 },
    { label: 'Q2 25', balance: 8_200 },
    { label: 'Q3 25', balance: 11_600 },
    { label: 'Q4 25', balance: 14_400 },
    { label: '2026', balance: 12_450 },
  ],
};

const RANGE_LABELS: Record<RangeKey, string> = {
  '1D': 'Balance — Last 24 Hours',
  '3D': 'Balance — Last 3 Days',
  '1W': 'Balance — Last Week',
  '1M': 'Balance — Last Month',
  '3M': 'Balance — Last 3 Months',
  '6M': 'Balance — Last 6 Months',
  '1Y': 'Balance — Last Year',
  ALL: 'Balance — All Time',
};

const RANGES: RangeKey[] = ['1D', '3D', '1W', '1M', '3M', '6M', '1Y', 'ALL'];
const ACCENT = '#f59e0b'; // amber-400
const chartConfig = { balance: { label: 'Balance', color: ACCENT } };
// ─────────────────────────────────────────────────────────────────────────────

function TrendBadge({
  value,
  prefix = '',
}: {
  value: number;
  prefix?: string;
}) {
  const positive = value >= 0;
  const color = positive ? 'text-emerald-400' : 'text-red-400';
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span className={`flex items-center gap-1 text-sm font-medium ${color}`}>
      <Icon className="h-4 w-4" />
      {positive ? '+' : ''}
      {prefix}
      {Math.abs(value).toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
    </span>
  );
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}

function ChartTooltip({ active, payload, label }: ChartTooltipProps) {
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
        })}
      </p>
    </div>
  );
}

interface AllocTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number }[];
}

function AllocTooltip({ active, payload }: AllocTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground">{item.name}</p>
      <p className="text-sm font-semibold text-foreground">{item.value}%</p>
    </div>
  );
}

export const InsightsPage = () => {
  const [range, setRange] = useState<RangeKey>('1W');
  const data = CHART_DATA[range];

  const first = data[0];
  const last = data[data.length - 1];
  const net = first && last ? last.balance - first.balance : 0;
  const pct = first && last ? (net / first.balance) * 100 : 0;
  const chartPositive = net >= 0;
  const ChartTrendIcon = chartPositive ? TrendingUp : TrendingDown;
  const chartTrendColor = chartPositive ? 'text-emerald-400' : 'text-red-400';

  const balPositive = TOTAL_BALANCE.percentChange24h >= 0;
  const balTrendColor = balPositive ? 'text-emerald-400' : 'text-red-400';
  const BalIcon = balPositive ? TrendingUp : TrendingDown;

  const pricePositive = GOLD_PRICE.percentChange24h >= 0;
  const priceTrendColor = pricePositive ? 'text-emerald-400' : 'text-red-400';
  const PriceIcon = pricePositive ? TrendingUp : TrendingDown;

  return (
    <div className="space-y-6">
      {/* Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {/* Card 1 – Total Balance */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Total Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="text-2xl font-semibold">
                $
                {TOTAL_BALANCE.balance.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net 24h</p>
                <p className={`text-sm font-medium ${balTrendColor}`}>
                  {TOTAL_BALANCE.netChange24h >= 0 ? '+' : ''}$
                  {Math.abs(TOTAL_BALANCE.netChange24h).toLocaleString(
                    'en-US',
                    { minimumFractionDigits: 2 },
                  )}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">% 24h</p>
                <p className={`text-sm font-medium ${balTrendColor}`}>
                  {TOTAL_BALANCE.percentChange24h >= 0 ? '+' : ''}
                  {TOTAL_BALANCE.percentChange24h.toFixed(2)}%
                </p>
              </div>
              <BalIcon className={`h-6 w-6 ${balTrendColor}`} />
            </div>
          </CardContent>
        </Card>

        {/* Card 2 – Gold Price (24k troy oz) */}
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              24k Gold — Troy Ounce
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground">Price</p>
              <p className="text-2xl font-semibold">
                $
                {GOLD_PRICE.pricePerOz.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net 24h</p>
                <TrendBadge value={GOLD_PRICE.netChange24h} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">% 24h</p>
                <TrendBadge value={GOLD_PRICE.percentChange24h} />
              </div>
              <PriceIcon className={`h-6 w-6 ${priceTrendColor}`} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Daily balance chart */}
      <Card className="bg-card border-border text-card-foreground">
        <CardHeader className="flex flex-row items-center justify-between pb-2 flex-wrap gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <CardTitle className="text-base font-semibold text-foreground">
              {RANGE_LABELS[range]}
            </CardTitle>
            <span
              className={`flex items-center gap-1 text-sm font-medium ${chartTrendColor}`}
            >
              <ChartTrendIcon className="h-4 w-4" />
              {chartPositive ? '+' : ''}$
              {Math.abs(net).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              <span className="text-xs opacity-75">
                ({chartPositive ? '+' : ''}
                {pct.toFixed(2)}%)
              </span>
            </span>
          </div>

          {/* Mobile combobox */}
          <div className="md:hidden">
            <Select
              value={range}
              onValueChange={(v) => setRange(v as RangeKey)}
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RANGES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {RANGE_LABELS[r].replace('Balance — ', '')}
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
                    ? 'bg-amber-500 hover:bg-amber-600 text-white'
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
                <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={ACCENT} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={ACCENT} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--color-border)"
              />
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
        </CardContent>
      </Card>

      {/* Allocation donut */}
      <Card className="bg-card border-border text-card-foreground">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Gold Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 py-4 px-6 min-[500px]:flex-row min-[500px]:justify-center">
          <ChartContainer
            config={allocationConfig}
            className="h-72 w-72 shrink-0"
          >
            <PieChart>
              <Pie
                data={ALLOCATION_DATA}
                cx="50%"
                cy="50%"
                innerRadius="55%"
                outerRadius="80%"
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              />
              <Tooltip content={<AllocTooltip />} />
            </PieChart>
          </ChartContainer>

          <div className="flex flex-col gap-4">
            {ALLOCATION_DATA.map((entry) => (
              <div key={entry.name} className="flex items-center gap-3">
                <span
                  className="h-3 w-3 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-sm text-foreground/80 w-14">
                  {entry.name}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {entry.value}%
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
