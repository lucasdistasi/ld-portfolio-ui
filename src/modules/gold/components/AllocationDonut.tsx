import { PieChart, Pie, Tooltip } from 'recharts';
import { ChartContainer } from '@/shared/shadcn/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { useGetBalanceByType } from '@/modules/gold/hooks/useGetBalanceByType';
import type { BalanceByTypeResponse } from '@/modules/gold/types/responses/balanceByTypeResponse';
import { SensitiveValue } from '@/shared/components/SensitiveValue';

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
        <SensitiveValue>
          ${Number(item.payload.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
        </SensitiveValue>
      </p>
    </div>
  );
}

function hasValidData(data: unknown): data is BalanceByTypeResponse {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>;
  return (
    typeof d.totalBalance === 'string' &&
    typeof d.barsBalance === 'string' &&
    typeof d.barsPercentage === 'string' &&
    typeof d.coinsBalance === 'string' &&
    typeof d.coinsPercentage === 'string'
  );
}

export const AllocationDonut = () => {
  const { data: balanceByType, isLoading: isLoadingAllocation, error } = useGetBalanceByType();

  if (error) {
    return errorUi();
  }

  if (isLoadingAllocation) {
    return skeletonUi();
  }

  if (!balanceByType || !hasValidData(balanceByType)) {
    return emptyUi();
  }

  const allocationData = [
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
  ];

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Gold Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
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
                <SensitiveValue>
                  ${Number(entry.balance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </SensitiveValue>
              </p>
            </div>
          ))}
          <div className="border-border border-t pt-2">
            <p className="text-muted-foreground text-xs">Total</p>
            <p className="text-foreground text-sm font-semibold">
              <SensitiveValue>
                ${Number(balanceByType.totalBalance).toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </SensitiveValue>
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

function errorUi() {
  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Gold Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex h-72 items-center justify-center">
        <span className="text-sm text-red-400">Error retrieving data</span>
      </CardContent>
    </Card>
  );
}

function emptyUi() {
  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Gold Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex h-72 items-center justify-center">
        <p className="text-muted-foreground text-sm">Not enough data</p>
      </CardContent>
    </Card>
  );
}

function skeletonUi() {
  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Gold Allocation
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 px-6 py-4 min-[500px]:flex-row min-[500px]:justify-center">
        <Skeleton className="h-72 w-72 shrink-0 rounded-full" />
        <div className="flex flex-col gap-4">
          {Object.keys(allocationConfig).map((id) => (
            <div key={id} className="flex items-center gap-3">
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
