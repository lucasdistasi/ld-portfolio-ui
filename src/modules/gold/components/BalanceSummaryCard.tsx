import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendBadge } from '@/shared/components/TrendBadge';
import { useGetTotalBalance } from '@/modules/gold/hooks/useGetTotalBalance';

export const BalanceSummaryCard = () => {
  const { data, isLoading, error } = useGetTotalBalance();

  const balanceValue = data?.balance ? Number(data.balance) : 0;
  const netChangeValue = data?.netChange ? Number(data.netChange) : 0;
  const percentageChangeValue = data?.percentageChange ?? 0;

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Total Balance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-48" />
          </div>
        ) : error ? (
          <div className="flex h-24 items-center justify-center">
            <p className="text-sm text-red-400">Error retrieving data</p>
          </div>
        ) : (
          <>
            <div>
              <p className="text-muted-foreground text-xs">Balance</p>
              <p className="text-2xl font-semibold">
                ${balanceValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h</p>
                <TrendBadge value={netChangeValue} prefix="$" />
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h</p>
                <span className="whitespace-nowrap">
                  <TrendBadge value={percentageChangeValue} suffix="%" />
                </span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
