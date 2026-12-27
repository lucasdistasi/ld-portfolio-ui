import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendBadge } from '@/shared/components/TrendBadge';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { useGetTotalBalance } from '@/modules/gold/hooks/useGetTotalBalance';

export const BalanceSummaryCard = () => {
  const { data, isLoading, error } = useGetTotalBalance();

  const balanceValue = data ? Number(data.balance) : 0;
  const netChangeValue = data ? Number(data.netChange24h) : 0;
  const percentageChangeValue = data?.percentChange24h ?? 0;

  return (
    <Card className="bg-card border-border text-card-foreground">
      <CardHeader className="pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
          Total Balance
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {isLoading && (
          <div className="space-y-3">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-48" />
          </div>
        )}
        {!isLoading && error && (
          <div className="flex h-24 items-center justify-center">
            <p className="text-sm text-red-400">Error retrieving data</p>
          </div>
        )}
        {!isLoading && !error && (
          <>
            <div>
              <p className="text-muted-foreground text-xs">Balance</p>
              <p className="text-2xl font-semibold">
                <SensitiveValue>${balanceValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</SensitiveValue>
              </p>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-xs">Net 24h Change</p>
                <SensitiveValue>
                  <TrendBadge value={netChangeValue} prefix="$" />
                </SensitiveValue>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground text-xs">% 24h Change</p>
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
