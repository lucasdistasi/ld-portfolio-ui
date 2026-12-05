import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendBadge } from '@/shared/components/TrendBadge';
import { SensitiveValue } from '@/shared/components/SensitiveValue';
import { useGetBalanceSummary } from '@/modules/cedears/hooks/useGetBalanceSummary';

export const BalanceCardsComponent = () => {
  const { data, isLoading, error } = useGetBalanceSummary();

  if (isLoading) {
    return (
      <>
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total ARS Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-48" />
          </CardContent>
        </Card>
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total USD Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-48" />
          </CardContent>
        </Card>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total ARS Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-24 items-center justify-center">
              <p className="text-sm text-red-400">Error retrieving data</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Total USD Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex h-24 items-center justify-center">
              <p className="text-sm text-red-400">Error retrieving data</p>
            </div>
          </CardContent>
        </Card>
      </>
    );
  }

  const arsBalance = data?.balance.ars ?? '0';
  const usdBalance = data?.balance.usd ?? '0';
  const arsMoneyChange = Number(data?.netChange24h.ars ?? 0);
  const usdMoneyChange = Number(data?.netChange24h.usd ?? 0);
  const arsPercentageChange = data?.percentChange24h.ars ?? 0;
  const usdPercentageChange = data?.percentChange24h.usd ?? 0;

  return (
    <>
      <Card className="bg-card border-border text-card-foreground">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Total ARS Balance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-muted-foreground text-xs">Balance</p>
            <p className="text-2xl font-semibold text-blue-400">
              <SensitiveValue>
                $
                {Number(arsBalance).toLocaleString('es-AR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </SensitiveValue>
            </p>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-xs">Net 24h</p>
              <SensitiveValue>
                <TrendBadge value={arsMoneyChange} prefix="$" />
              </SensitiveValue>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground text-xs">% 24h</p>
              <TrendBadge value={arsPercentageChange} suffix="%" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="bg-card border-border text-card-foreground">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Total USD Balance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="text-muted-foreground text-xs">Balance</p>
            <p className="text-2xl font-semibold text-emerald-400">
              <SensitiveValue>
                $
                {Number(usdBalance).toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </SensitiveValue>
            </p>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-xs">Net 24h</p>
              <SensitiveValue>
                <TrendBadge value={usdMoneyChange} prefix="$" />
              </SensitiveValue>
            </div>
            <div className="text-right">
              <p className="text-muted-foreground text-xs">% 24h</p>
              <TrendBadge value={usdPercentageChange} suffix="%" />
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};
