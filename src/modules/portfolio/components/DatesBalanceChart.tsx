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
import { DateRange } from '@/shared/types/DateRange.ts';
import { useGetDatesBalance } from '@/modules/portfolio/hooks/useGetDatesBalance.ts';
import { formatDate } from '@/shared/utils/utils.ts';
import { Skeleton } from '@/shadcn/components/ui/skeleton.tsx';

type RangeKey = '1D' | '3D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'ALL';

const RANGE_TO_DATE_RANGE: Record<RangeKey, DateRange> = {
  '1D': DateRange.LAST_DAY,
  '3D': DateRange.THREE_DAYS,
  '1W': DateRange.ONE_WEEK,
  '1M': DateRange.ONE_MONTH,
  '3M': DateRange.THREE_MONTHS,
  '6M': DateRange.SIX_MONTHS,
  '1Y': DateRange.ONE_YEAR,
  ALL: DateRange.ALL,
};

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

export function DatesBalanceChart() {
  const [range, setRange] = useState<RangeKey>('1W');
  const { data: response, isLoading } = useGetDatesBalance(
    RANGE_TO_DATE_RANGE[range],
  );
  const balances = response?.data.balances ?? [];
  const chartData = balances.map((d) => ({
    label: formatDate(d.date),
    balance: parseFloat(d.balance),
  }));
  const absoluteChange = response?.data.absoluteChange ?? 0;
  const percentChange = response?.data.percentChange ?? 0;
  const positive = absoluteChange >= 0;
  const TrendIcon = positive ? TrendingUp : TrendingDown;
  const trendColor = positive ? 'text-emerald-400' : 'text-red-400';

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row items-center justify-between pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <CardTitle className="text-base font-semibold text-foreground">
            {RANGE_LABELS[range]}
          </CardTitle>
          {isLoading ? (
            <Skeleton className="h-5 w-24" />
          ) : (
            <span
              className={`flex items-center gap-1 text-sm font-medium ${trendColor}`}
            >
              <TrendIcon className="h-4 w-4" />
              {positive ? '+' : ''}$
              {Math.abs(absoluteChange).toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
              <span className="text-xs opacity-75">
                ({positive ? '+' : ''}
                {percentChange.toFixed(2)}%)
              </span>
            </span>
          )}
        </div>

        {/* Mobile: combobox */}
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
        {isLoading ? (
          <Skeleton className="h-96 w-full" />
        ) : (
          <ChartContainer config={chartConfig} className="h-96 w-full">
            <AreaChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="balanceGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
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
        )}
      </CardContent>
    </Card>
  );
}
