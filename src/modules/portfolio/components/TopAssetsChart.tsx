import { PieChart, Pie, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetTopAssetsByBalance } from '../hooks/useGetTopAssetsByBalance';

const COLORS = [
  '#f59e0b',
  '#6366f1',
  '#3b82f6',
  '#10b981',
  '#8b5cf6',
  '#06b6d4',
  '#f97316',
  '#ec4899',
  '#ef4444',
  '#84cc16',
  '#a1a1aa',
];

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: { ticker: string; value: number; fill: string } }[];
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
  const { data, isLoading, error } = useGetTopAssetsByBalance();

  if (error) {
    return (
      <Card className="bg-card border-border text-card-foreground flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Top Assets Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-72">
          <span className="text-red-400 text-sm">Error retrieving data</span>
        </CardContent>
      </Card>
    );
  }

  if (isLoading || !data) {
    return (
      <Card className="bg-card border-border text-card-foreground flex flex-col">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Top Assets Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 py-4 px-6 min-[500px]:flex-row min-[500px]:justify-center">
          <Skeleton className="h-72 w-72 shrink-0 rounded-full" />
          <div className="flex flex-col gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-2.5 w-2.5 rounded-full" />
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-4 w-8" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = data.data.map((asset, i) => ({
    ticker: asset.ticker,
    value: asset.allocation,
    fill: COLORS[i % COLORS.length],
  }));

  const chartConfig = Object.fromEntries(
    chartData.map((d) => [d.ticker, { label: d.ticker, color: d.fill }]),
  );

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
              data={chartData}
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
          {chartData.map((entry) => (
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
