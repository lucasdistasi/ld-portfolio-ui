import { useState } from 'react';
import { Pie, PieChart, Tooltip } from 'recharts';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Button } from '@/shared/shadcn/components/ui/button';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import type { CedearsCurrency } from '@/modules/cedears/types/responses/topCedearResponse';

interface BrokerAllocation {
  name: string;
  balance: {
    ars: string;
    usd: string;
  };
}

interface CedearBrokersDistributionChartProps {
  brokers: BrokerAllocation[];
}

interface TooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; payload: { balance: number } }[];
  currency: CedearsCurrency;
}

const BROKER_COLORS = ['#3b82f6', '#34d399', '#f59e0b', '#a78bfa', '#f472b6', '#22d3ee'];
const CURRENCIES: CedearsCurrency[] = ['ARS', 'USD'];

const formatBalance = (value: number, currency: CedearsCurrency) => {
  const formatted = value.toLocaleString(currency === 'ARS' ? 'es-AR' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return currency === 'ARS' ? `AR$ ${formatted}` : `U$D ${formatted}`;
};

function BrokerTooltip({ active, payload, currency }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;

  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground text-xs">{item.name}</p>
      <p className="text-foreground text-sm font-semibold">{item.value.toFixed(1)}%</p>
      <p className="text-muted-foreground text-xs">
        <SensitiveValue>{formatBalance(item.payload.balance, currency)}</SensitiveValue>
      </p>
    </div>
  );
}

export const CedearBrokersDistributionChart = ({ brokers }: CedearBrokersDistributionChartProps) => {
  const [currency, setCurrency] = useState<CedearsCurrency>('ARS');
  const balanceKey = currency.toLowerCase() as 'ars' | 'usd';
  const brokerBalances = brokers.map((broker, index) => ({
    ...broker,
    balance: Number(broker.balance[balanceKey]),
    fill: BROKER_COLORS[index % BROKER_COLORS.length],
  }));
  const totalBalance = brokerBalances.reduce((total, broker) => total + broker.balance, 0);
  const chartData = brokerBalances.map((broker) => ({
    name: broker.name,
    value: totalBalance > 0 ? (broker.balance / totalBalance) * 100 : 0,
    balance: broker.balance,
    fill: broker.fill,
  }));
  const chartConfig = Object.fromEntries(
    chartData.map((entry) => [entry.name, { label: entry.name, color: entry.fill }]),
  );

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Broker Distribution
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
              onClick={() => setCurrency(value)}
            >
              {value}
            </Button>
          ))}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 px-6 py-4 sm:flex-row sm:justify-center">
        {brokerBalances.length === 0 || totalBalance === 0 ? (
          <p className="text-muted-foreground flex h-72 items-center text-sm">No broker data available</p>
        ) : (
          <>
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
                  nameKey="name"
                  strokeWidth={0}
                />
                <Tooltip content={<BrokerTooltip currency={currency} />} />
              </PieChart>
            </ChartContainer>

            <div className="flex w-full max-w-sm flex-col gap-3">
              {chartData.map((entry) => (
                <div key={entry.name} className="flex items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: entry.fill }} />
                    <span className="text-foreground/80 truncate text-sm">{entry.name}</span>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-foreground text-sm font-semibold">{entry.value.toFixed(1)}%</p>
                    <p className="text-muted-foreground text-xs">
                      <SensitiveValue>{formatBalance(entry.balance, currency)}</SensitiveValue>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
