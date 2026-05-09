import { PieChart, Pie, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/ui/card";
import { ChartContainer } from "@/shadcn/components/ui/chart";

const ALLOCATION_DATA = [
  { name: "Crypto", value: 43, color: "#a78bfa", fill: "#a78bfa" },
  { name: "Stocks", value: 37, color: "#60a5fa", fill: "#60a5fa" },
  { name: "Gold", value: 20, color: "#fbbf24", fill: "#fbbf24" },
];

const chartConfig = {
  Crypto: { label: "Crypto", color: "#a78bfa" },
  Stocks: { label: "Stocks", color: "#60a5fa" },
  Gold: { label: "Gold", color: "#fbbf24" },
};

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

export function AllocationChart() {
  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Portfolio Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-row items-center justify-center gap-4 py-4 px-6">
        <ChartContainer config={chartConfig} className="h-64 w-64 shrink-0">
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
            ></Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ChartContainer>

        <div className="hidden min-[500px]:flex flex-col gap-4">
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
  );
}
