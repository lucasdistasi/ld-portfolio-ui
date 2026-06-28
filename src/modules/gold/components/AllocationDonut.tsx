import { PieChart, Pie, Tooltip } from 'recharts';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { useGetBalanceByType } from '@/modules/gold/hooks/useGetBalanceByType';

const allocationConfig = {
  Bars: { label: 'Bars', color: '#f59e0b' },
  Coins: { label: 'Coins', color: '#fbbf24' },
};

interface AllocTooltipProps {
  active?: boolean;
  payload?: { name: string; value: number; payload: { balance: string } }[];
}

function AllocTooltip({ active, payload }: AllocTooltipProps) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  if (!item) return null;
  return (
    <div className="border-border bg-popover rounded-lg border px-3 py-2 shadow-lg">
      <p className="text-muted-foreground text-xs">{item.name}</p>
      <p className="text-foreground text-sm font-semibold">{item.value}%</p>
      <p className="text-muted-foreground text-xs">
        ${Number(item.payload.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </p>
    </div>
  );
}

export const AllocationDonut = () => {
  const { data: balanceByType, isLoading: isLoadingAllocation } = useGetBalanceByType();

  const allocationData = balanceByType
    ? [
        {
          name: 'Bars',
          value: Number(balanceByType.barsPercentage),
          balance: balanceByType.barsBalance,
          color: '#f59e0b',
          fill: '#f59e0b',
        },
        {
          name: 'Coins',
          value: Number(balanceByType.coinsPercentage),
          balance: balanceByType.coinsBalance,
          color: '#fbbf24',
          fill: '#fbbf24',
        },
      ]
    : [];

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Gold Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
        {isLoadingAllocation ? (
          <p className="text-muted-foreground text-sm">Loading...</p>
        ) : !balanceByType ? (
          <p className="text-muted-foreground text-sm">No allocation data available.</p>
        ) : (
          <>
            <ChartContainer config={allocationConfig} className="h-72 w-72 shrink-0">
              <PieChart>
                <Pie
                  data={allocationData}
                  cx="50%"
                  cy="50%"
                  innerRadius="55%"
                  outerRadius="80%"
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                />
                <Tooltip content={<AllocTooltip />} />
              </PieChart>
            </ChartContainer>

            <div className="flex flex-col gap-4">
              {allocationData.map((entry) => (
                <div key={entry.name} className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-3">
                    <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-foreground/80 w-14 text-sm">{entry.name}</span>
                    <span className="text-foreground text-sm font-semibold">{entry.value}%</span>
                  </div>
                  <p className="text-muted-foreground pl-6 text-xs">
                    ${Number(entry.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              ))}
              <div className="border-border border-t pt-2">
                <p className="text-muted-foreground text-xs">Total</p>
                <p className="text-foreground text-sm font-semibold">
                  ${Number(balanceByType.totalBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
