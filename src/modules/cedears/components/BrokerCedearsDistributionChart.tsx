import { Pie, PieChart, Tooltip } from 'recharts';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';
import type { BrokerDetailsResponse } from '@/modules/cedears/types/responses/brokerDetailsResponse';
import { brokerCedearColors } from '@/modules/cedears/constants/brokerDetailsColors';
import { sortByBalance } from '@/modules/cedears/utils/sortByBalance';

interface BrokerCedearsDistributionChartProps {
  cedears: BrokerDetailsResponse['cedears'];
  currency: CedearsCurrency;
  onCurrencyChange: (currency: CedearsCurrency) => void;
}

interface DistributionTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number }[];
}

const CURRENCIES: CedearsCurrency[] = ['ARS', 'USD'];

function DistributionTooltip({ active, payload }: DistributionTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;

  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground text-xs">{item.name}</p>
      <p className="text-foreground text-sm font-semibold">{item.value.toFixed(1)}%</p>
    </div>
  );
}

export const BrokerCedearsDistributionChart = ({
  cedears,
  currency,
  onCurrencyChange,
}: BrokerCedearsDistributionChartProps) => {
  const balanceKey = currency === 'ARS' ? 'ars' : 'usd';
  const data = sortByBalance(
    cedears.map((cedear, index) => ({
      name: cedear.ticker,
      value: cedear.percentageAllocation[balanceKey],
      balance: cedear.balance[balanceKey],
      color: brokerCedearColors[index % brokerCedearColors.length],
      fill: brokerCedearColors[index % brokerCedearColors.length],
    })),
    (item) => item.balance,
  );
  const chartConfig = Object.fromEntries(data.map((item) => [item.name, { label: item.name, color: item.color }]));

  return (
    <Card className="bg-card border-border text-card-foreground flex-1">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Cedears Distribution
        </CardTitle>
        <div className="flex gap-1">
          {CURRENCIES.map((value) => (
            <Button
              key={value}
              size="sm"
              variant={currency === value ? 'default' : 'ghost'}
              className={
                currency === value
                  ? `${value === 'ARS' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white`
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }
              aria-pressed={currency === value}
              onClick={() => onCurrencyChange(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
        <ChartContainer config={chartConfig} className="h-72 w-72 shrink-0">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              dataKey="value"
              nameKey="name"
              strokeWidth={0}
            />
            <Tooltip content={<DistributionTooltip />} />
          </PieChart>
        </ChartContainer>

        <div className="flex flex-col gap-2 min-[500px]:gap-3">
          {data.map((item) => (
            <div key={item.name} className="flex items-center gap-3">
              <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-foreground/80 w-20 truncate text-sm">{item.name}</span>
              <span className="text-foreground text-sm font-semibold">{item.value.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
