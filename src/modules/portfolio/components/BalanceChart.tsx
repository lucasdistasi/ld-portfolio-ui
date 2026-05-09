import { useState } from "react";
import {
  CartesianGrid,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shadcn/components/ui/card";
import { Button } from "@/shadcn/components/ui/button";
import { ChartContainer } from "@/shadcn/components/ui/chart";

type RangeKey = "1D" | "3D" | "1W";

interface DataPoint {
  label: string;
  balance: number;
}

const MOCK_DATA: Record<RangeKey, DataPoint[]> = {
  "1D": [
    { label: "00:00", balance: 38400 },
    { label: "04:00", balance: 44200 },
    { label: "08:00", balance: 39800 },
    { label: "12:00", balance: 47500 },
    { label: "16:00", balance: 35100 },
    { label: "20:00", balance: 51200 },
    { label: "23:59", balance: 42350 },
  ],
  "3D": [
    { label: "Day 1 AM", balance: 52000 },
    { label: "Day 1 PM", balance: 34500 },
    { label: "Day 2 AM", balance: 61200 },
    { label: "Day 2 PM", balance: 29800 },
    { label: "Day 3 AM", balance: 55400 },
    { label: "Day 3 PM", balance: 42350 },
  ],
  "1W": [
    { label: "Mon", balance: 55000 },
    { label: "Tue", balance: 31200 },
    { label: "Wed", balance: 67400 },
    { label: "Thu", balance: 28900 },
    { label: "Fri", balance: 59800 },
    { label: "Sat", balance: 38100 },
    { label: "Sun", balance: 42350 },
  ],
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
      <p className="text-sm font-semibold text-violet-400">
        $
        {Number(payload[0].value).toLocaleString("en-US", {
          minimumFractionDigits: 2,
        })}
      </p>
    </div>
  );
}

const RANGE_LABELS: Record<RangeKey, string> = {
  "1D": "Balance — Last 24 Hours",
  "3D": "Balance — Last 3 Days",
  "1W": "Balance — Last Week",
};

const RANGES: RangeKey[] = ["1D", "3D", "1W"];

const chartConfig = {
  balance: {
    label: "Balance",
    color: "#a78bfa",
  },
};

export function BalanceChart() {
  const [range, setRange] = useState<RangeKey>("1W");
  const data = MOCK_DATA[range];

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row items-center justify-between pb-2 flex-wrap gap-2">
        <CardTitle className="text-base font-semibold text-foreground">
          {RANGE_LABELS[range]}
        </CardTitle>

        <div className="flex gap-2">
          {RANGES.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={range === r ? "default" : "ghost"}
              className={
                range === r
                  ? "bg-violet-600 hover:bg-violet-700 text-white"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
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
              <linearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              axisLine={{ stroke: "var(--color-border)" }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "var(--color-muted-foreground)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `$${(v / 1000).toFixed(1)}k`}
              width={56}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#a78bfa"
              strokeWidth={2}
              fill="url(#balanceGradient)"
              dot={false}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
