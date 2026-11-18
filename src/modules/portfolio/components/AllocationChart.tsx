import { PieChart, Pie, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetPortfolioAllocation } from '../hooks/useGetPortfolioAllocation';

const COLOR_BY_ASSET = {
  Crypto: '#3b82f6',
  Cedears: '#8b5cf6',
  Gold: '#fbbf24',
} as const;

const chartConfig = {
  Crypto: { label: 'Crypto', color: '#3b82f6' },
  Cedears: { label: 'Cedears', color: '#8b5cf6' },
  Gold: { label: 'Gold', color: '#fbbf24' },
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  const { name, value } = item;
  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground text-xs">{name}</p>
      <p className="text-foreground text-sm font-semibold">{value}%</p>
    </div>
  );
}

export function AllocationChart() {
  const { data, isLoading, error } = useGetPortfolioAllocation();

  if (error) {
    return (
      <Card
        role="group"
        aria-label="Portfolio allocation"
        className="bg-card border-border text-card-foreground flex flex-col"
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Portfolio Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-72 items-center justify-center">
          <span role="alert" className="text-sm text-red-400">
            Error retrieving data
          </span>
        </CardContent>
      </Card>
    );
  }

  if (isLoading || !data) {
    return (
      <Card
        role="group"
        aria-label="Portfolio allocation"
        className="bg-card border-border text-card-foreground flex flex-col"
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Portfolio Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
          <Skeleton className="h-72 w-72 shrink-0 rounded-full" />
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              // eslint-disable-next-line react-x/no-array-index-key
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-3 w-3 rounded-full" />
                <Skeleton className="h-4 w-14" />
                <Skeleton className="h-4 w-10" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.gold === 0 && data.cedears === 0 && data.crypto === 0) {
    return (
      <Card
        role="group"
        aria-label="Portfolio allocation"
        className="bg-card border-border text-card-foreground flex flex-col"
      >
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Portfolio Allocation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-72 items-center justify-center">
          <span className="text-muted-foreground text-sm">No assets found</span>
        </CardContent>
      </Card>
    );
  }

  const chartData = [
    {
      name: 'Crypto',
      value: data.crypto,
      color: COLOR_BY_ASSET.Crypto,
      fill: COLOR_BY_ASSET.Crypto,
    },
    {
      name: 'Cedears',
      value: data.cedears,
      color: COLOR_BY_ASSET.Cedears,
      fill: COLOR_BY_ASSET.Cedears,
    },
    {
      name: 'Gold',
      value: data.gold,
      color: COLOR_BY_ASSET.Gold,
      fill: COLOR_BY_ASSET.Gold,
    },
  ];

  return (
    <Card
      role="group"
      aria-label="Portfolio allocation"
      className="bg-card border-border text-card-foreground flex flex-col"
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Portfolio Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
        <ChartContainer config={chartConfig} className="h-72 w-72 shrink-0">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            ></Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ChartContainer>

        <div className="flex flex-col gap-4">
          {chartData.map((entry) => (
            <div key={entry.name} className="flex items-center gap-3">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
              <span className="text-foreground/80 w-14 text-sm">{entry.name}</span>
              <span className="text-foreground text-sm font-semibold">{entry.value}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
