import { useState } from 'react';
import { PieChart, Pie, Tooltip } from 'recharts';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetBrokersDistribution } from '@/modules/cedears/hooks/useGetBrokersDistribution';
import type { BrokerBalanceResponse } from '@/modules/cedears/types/responses/brokerBalanceResponse';
import { sortByBalance } from '@/modules/cedears/utils/sortByBalance';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { DistributionChartTooltip } from './DistributionChartTooltip';

const OTHERS_COLOR = '#6b7280';

function generateColor(index: number): string {
  const hue = (index * 137.508) % 360;
  return `hsl(${hue}, 65%, 55%)`;
}

function enrichData(data: BrokerBalanceResponse[], currencyKey: 'ars' | 'usd') {
  return data.map((entry, i) => ({
    name: entry.name,
    balance: entry.balance[currencyKey],
    percentage: entry.percentage[currencyKey],
    color: entry.name === 'Others' ? OTHERS_COLOR : generateColor(i),
    fill: entry.name === 'Others' ? OTHERS_COLOR : generateColor(i),
  }));
}

const CURRENCIES: { key: 'ARS' | 'USD'; label: string }[] = [
  { key: 'ARS', label: 'ARS' },
  { key: 'USD', label: 'USD' },
];

export const BrokersDistributionChart = () => {
  const [currency, setCurrency] = useState<'ARS' | 'USD'>('ARS');
  const { data, isLoading, isFetching, error } = useGetBrokersDistribution();
  const currencyKey = currency === 'ARS' ? 'ars' : 'usd';
  const currentData = data ? sortByBalance(data, (broker) => broker.balance[currencyKey]) : null;

  if (error) {
    return (
      <Card className="bg-card border-border text-card-foreground flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Brokers Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-72 items-center justify-center">
          <span className="text-sm text-red-400">Error retrieving data</span>
        </CardContent>
      </Card>
    );
  }

  if (!currentData && isLoading) {
    return (
      <Card className="bg-card border-border text-card-foreground flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Brokers Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
          <Skeleton className="h-72 w-72 shrink-0 rounded-full" />
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map((i) => (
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

  if (!currentData || currentData.length === 0) {
    return (
      <Card className="bg-card border-border text-card-foreground flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Brokers Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="flex h-72 items-center justify-center">
          <p className="text-muted-foreground text-sm">Not enough data</p>
        </CardContent>
      </Card>
    );
  }

  const enriched = enrichData(currentData, currencyKey);
  const chartConfig = Object.fromEntries(enriched.map((e) => [e.name, { label: e.name, color: e.color }]));
  const balanceColor = currency === 'ARS' ? 'text-blue-400' : 'text-emerald-400';

  return (
    <Card role="group" aria-label="Brokers distribution" className="bg-card border-border text-card-foreground flex-1">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Brokers Distribution
        </CardTitle>
        <div className="flex gap-1">
          {CURRENCIES.map((c) => (
            <Button
              key={c.key}
              size="sm"
              variant={currency === c.key ? 'default' : 'ghost'}
              className={
                currency === c.key
                  ? `${c.key === 'ARS' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white`
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              }
              aria-pressed={currency === c.key}
              onClick={() => setCurrency(c.key)}
            >
              {c.label}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent
        className={`flex flex-1 flex-col items-center justify-center gap-4 px-6 py-4 min-[500px]:flex-row ${isFetching && currentData ? 'opacity-60 transition-opacity duration-200' : ''}`}
      >
        <ChartContainer config={chartConfig} className="h-72 w-72 shrink-0">
          <PieChart>
            <Pie
              data={enriched}
              cx="50%"
              cy="50%"
              innerRadius="55%"
              outerRadius="80%"
              paddingAngle={3}
              dataKey="percentage"
              nameKey="name"
              strokeWidth={0}
            />
            <Tooltip content={<DistributionChartTooltip />} />
          </PieChart>
        </ChartContainer>

        <div className="flex flex-col gap-3">
          {enriched.map((entry) => (
            <div key={entry.name} className="flex flex-col gap-0.5">
              <div className="flex items-center gap-3">
                <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                <span className="text-foreground/80 w-20 truncate text-sm">{entry.name}</span>
                <span className="text-foreground text-sm font-semibold">{entry.percentage.toFixed(2)}%</span>
              </div>
              <p className={`pl-6 text-xs ${balanceColor}`}>
                <SensitiveValue>
                  $
                  {Number(entry.balance).toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </SensitiveValue>
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
