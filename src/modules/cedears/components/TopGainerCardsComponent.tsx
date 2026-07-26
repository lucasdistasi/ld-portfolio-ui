import { Card, CardContent, CardHeader, CardTitle } from '@/shared/shadcn/components/ui/card';
import { Skeleton } from '@/shared/shadcn/components/ui/skeleton';
import { TrendBadge } from '@/shared/components/TrendBadge';
import { useGetTopGainer } from '@/modules/cedears/hooks/useGetTopGainer';

export const TopGainerCardsComponent = () => {
  const { data, isLoading, error } = useGetTopGainer();

  if (isLoading) {
    return (
      <>
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Top Gainer 24h (ARS)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-5 w-16" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-5 w-16" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border text-card-foreground">
          <CardHeader className="pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
              Top Gainer 24h (USD)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-5 w-24" />
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-5 w-16" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-5 w-16" />
              </div>
              <div className="space-y-1">
                <Skeleton className="h-3 w-10" />
                <Skeleton className="h-5 w-16" />
              </div>
            </div>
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
              Top Gainer 24h (ARS)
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
              Top Gainer 24h (USD)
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

  const arsGainer = data?.arsGainer;
  const usdGainer = data?.usdGainer;

  return (
    <>
      <Card className="bg-card border-border text-card-foreground">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Top Gainer 24h (ARS)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-center space-y-3">
          <div>
            <p className="text-2xl font-semibold">{arsGainer?.ticker ?? '-'}</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="text-muted-foreground text-xs">Price</p>
              <p className="text-sm font-medium">
                ARS {arsGainer ? Number(arsGainer.price).toLocaleString('es-AR', { maximumFractionDigits: 0 }) : '-'}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Net 24h</p>
              {arsGainer ? (
                <p className="text-sm font-medium">
                  <TrendBadge value={Number(arsGainer.netLastDayChange)} prefix="$" />
                </p>
              ) : (
                <p className="text-muted-foreground text-sm font-medium">-</p>
              )}
            </div>
            <div>
              <p className="text-muted-foreground text-xs">% 24h</p>
              {arsGainer ? (
                <p className="text-sm font-medium">
                  <TrendBadge value={Number(arsGainer.percentageLastDayChange)} suffix="%" />
                </p>
              ) : (
                <p className="text-muted-foreground text-sm font-medium">-</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      <Card className="bg-card border-border text-card-foreground">
        <CardHeader className="pb-2">
          <CardTitle className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
            Top Gainer 24h (USD)
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-center space-y-3">
          <div>
            <p className="text-2xl font-semibold">{usdGainer?.ticker ?? '-'}</p>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="text-muted-foreground text-xs">Price</p>
              <p className="text-sm font-medium">
                ${' '}
                {usdGainer
                  ? Number(usdGainer.price).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : '-'}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Net 24h</p>
              {usdGainer ? (
                <p className="text-sm font-medium">
                  <TrendBadge value={Number(usdGainer.netLastDayChange)} prefix="$" />
                </p>
              ) : (
                <p className="text-muted-foreground text-sm font-medium">-</p>
              )}
            </div>
            <div>
              <p className="text-muted-foreground text-xs">% 24h</p>
              {usdGainer ? (
                <p className="text-sm font-medium">
                  <TrendBadge value={Number(usdGainer.percentageLastDayChange)} suffix="%" />
                </p>
              ) : (
                <p className="text-muted-foreground text-sm font-medium">-</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
};
