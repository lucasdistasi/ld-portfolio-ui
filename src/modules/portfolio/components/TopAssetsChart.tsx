import { PieChart, Pie, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';

interface AssetSlice {
  ticker: string;
  value: number;
  fill: string;
}

const CHART_DATA: AssetSlice[] = [
  { ticker: 'BTC', value: 22, fill: '#f59e0b' },
  { ticker: 'ETH', value: 12, fill: '#6366f1' },
  { ticker: 'AAPL', value: 10, fill: '#3b82f6' },
  { ticker: 'Gold', value: 8, fill: '#fbbf24' },
  { ticker: 'NVDA', value: 7, fill: '#10b981' },
  { ticker: 'SOL', value: 6, fill: '#8b5cf6' },
  { ticker: 'MSFT', value: 5, fill: '#06b6d4' },
  { ticker: 'BNB', value: 4, fill: '#f97316' },
  { ticker: 'ADA', value: 3, fill: '#ec4899' },
  { ticker: 'TSLA', value: 3, fill: '#ef4444' },
  { ticker: 'Others', value: 20, fill: '#a1a1aa' },
];

const chartConfig = Object.fromEntries(
  CHART_DATA.map((d) => [d.ticker, { label: d.ticker, color: d.fill }]),
);

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: AssetSlice }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const { ticker, value, fill } = payload[0].payload;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground mb-1">{ticker}</p>
      <p className="text-sm font-semibold" style={{ color: fill }}>
        {value}%
      </p>
    </div>
  );
}

export function TopAssetsChart() {
  return (
    <Card className="bg-card border-border text-card-foreground flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Top Assets Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 py-4 px-6 min-[500px]:flex-row min-[500px]:justify-center">
        <ChartContainer config={chartConfig} className="h-72 w-72 shrink-0">
          <PieChart>
            <Pie
              data={CHART_DATA}
              cx="50%"
              cy="50%"
              innerRadius="50%"
              outerRadius="85%"
              paddingAngle={3}
              cornerRadius={4}
              dataKey="value"
              strokeWidth={0}
            />
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ChartContainer>

        {/* Legend */}
        <div className="flex flex-col gap-2">
          {CHART_DATA.map((entry) => (
            <div key={entry.ticker} className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: entry.fill }}
              />
              <span className="text-sm text-muted-foreground w-12">
                {entry.ticker}
              </span>
              <span className="text-sm font-semibold">{entry.value}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
