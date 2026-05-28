import { PieChart, Pie, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/shadcn/components/ui/card';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';

export interface DistributionEntry {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 shadow-lg">
      <p className="text-xs text-muted-foreground">{name}</p>
      <p className="text-sm font-semibold text-foreground">{value}%</p>
    </div>
  );
}

interface DistributionChartProps {
  title: string;
  data: DistributionEntry[];
}

export function DistributionChart({ title, data }: DistributionChartProps) {
  const chartConfig = Object.fromEntries(
    data.map((d) => [d.name, { label: d.name, color: d.color }]),
  );

  const enriched = data.map((d) => ({ ...d, fill: d.color }));

  return (
    <Card className="bg-card border-border text-card-foreground flex-1">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 py-4 px-6 min-[500px]:flex-row min-[500px]:justify-center">
        <ChartContainer config={chartConfig} className="h-72 w-72 shrink-0">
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

        <div className="flex flex-col gap-2 min-[500px]:gap-3">
          {enriched.map((entry) => (
            <div key={entry.name} className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm text-foreground/80 w-20 truncate">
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
  );
}
