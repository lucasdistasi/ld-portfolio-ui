import type { ReactNode } from 'react';
import { Bar, BarChart, Cell, LabelList, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { cn } from '@/shared/shadcn/lib/utils';

export interface DistributionEntry {
  id?: string;
  name: string;
  value: number;
  color: string;
  ticker?: string;
  balanceUsd?: string | null;
  aggregateCount?: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload?: DistributionEntry }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length || !payload[0].payload) return null;
  const entry = payload[0].payload;

  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-foreground text-sm font-semibold">
        {entry.name}
        {entry.aggregateCount !== undefined && ` (${entry.aggregateCount})`}
        {entry.ticker && <span className="text-muted-foreground ml-1 font-normal">({entry.ticker})</span>}
      </p>
      {entry.balanceUsd !== undefined && (
        <p className="text-foreground mt-1 text-sm font-semibold">
          <SensitiveValue>{formatUsd(entry.balanceUsd)}</SensitiveValue>
        </p>
      )}
      {entry.balanceUsd === undefined && (
        <p className="text-foreground mt-1 text-sm font-semibold">{entry.value.toFixed(2)}%</p>
      )}
    </div>
  );
}

function formatUsd(value: string | null) {
  if (value === null) return '—';

  return `$${Number(value).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

interface DistributionChartProps {
  title: string;
  data: DistributionEntry[];
  headerAction?: ReactNode;
  compact?: boolean;
  centerContent?: boolean;
  visualization?: 'donut' | 'bars';
  legendPosition?: 'side' | 'bottom';
}

export function DistributionChart({
  title,
  data,
  headerAction,
  compact = false,
  centerContent = false,
  visualization = 'donut',
  legendPosition = 'side',
}: DistributionChartProps) {
  const chartConfig = Object.fromEntries(data.map((d) => [d.name, { label: d.name, color: d.color }]));

  const enriched = data.map((d) => ({ ...d, fill: d.color }));
  const barData = [...enriched]
    .sort((a, b) => {
      const aIsOthers = a.aggregateCount !== undefined;
      const bIsOthers = b.aggregateCount !== undefined;

      if (aIsOthers !== bIsOthers) return aIsOthers ? 1 : -1;

      return b.value - a.value;
    })
    .map((entry) => ({ ...entry, label: entry.ticker ?? entry.name }));
  const chartClassName = compact ? 'h-44 w-44 shrink-0 xl:h-40 xl:w-40 2xl:h-48 2xl:w-48' : 'h-72 w-72 shrink-0';

  return (
    <Card className="bg-card border-border text-card-foreground flex-1">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">{title}</CardTitle>
        {headerAction}
      </CardHeader>
      <CardContent
        className={cn(
          'flex flex-col items-center gap-4 px-6 py-4',
          visualization === 'donut' && legendPosition === 'side' && 'min-[500px]:flex-row min-[500px]:justify-center',
          centerContent && 'flex-1',
          centerContent && 'justify-center',
        )}
      >
        {enriched.length === 0 ? (
          <p className="text-muted-foreground py-20 text-sm">No distribution data available.</p>
        ) : visualization === 'bars' ? (
          <ChartContainer
            config={chartConfig}
            className="aspect-auto w-full"
            style={{ height: `${Math.max(160, barData.length * 34)}px` }}
          >
            <BarChart data={barData} layout="vertical" margin={{ top: 4, right: 60, bottom: 4, left: 0 }}>
              <XAxis type="number" domain={[0, 100]} hide />
              <YAxis dataKey="label" type="category" width={96} tickLine={false} axisLine={false} interval={0} />
              <Tooltip content={<CustomTooltip />} cursor={false} />
              <Bar dataKey="value" radius={4} maxBarSize={16}>
                {barData.map((entry) => (
                  <Cell key={entry.id ?? entry.name} fill={entry.color} />
                ))}
                <LabelList
                  dataKey="value"
                  position="right"
                  formatter={(value) => `${Number(value).toFixed(2)}%`}
                  fill="currentColor"
                  fontSize={12}
                />
              </Bar>
            </BarChart>
          </ChartContainer>
        ) : (
          <>
            <ChartContainer config={chartConfig} className={chartClassName}>
              <PieChart>
                <Pie
                  data={enriched}
                  cx="50%"
                  cy="50%"
                  innerRadius="55%"
                  outerRadius="80%"
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                />
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ChartContainer>

            <div
              className={cn(
                'flex w-full min-w-0 flex-col gap-2 min-[500px]:gap-3',
                legendPosition === 'side' && 'min-[500px]:w-auto',
              )}
            >
              {enriched.map((entry) => (
                <div key={entry.id ?? entry.name} className="flex min-w-0 items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                    <div className="min-w-0">
                      <p className="text-foreground/80 truncate text-sm">{entry.ticker ?? entry.name}</p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-foreground text-sm font-semibold">{entry.value.toFixed(2)}%</p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
